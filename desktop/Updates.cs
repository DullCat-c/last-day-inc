using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

internal sealed class UpdateInfo {
    public string version {get;set;}
    public int size {get;set;}
    public string sha256 {get;set;}
    public string signature {get;set;}
}

internal static class Updates {
    internal const string Releases="https://github.com/DullCat-c/last-day-inc/releases";
    internal const string Manifest=Releases+"/latest/download/update.json";
    internal const string Mirror="https://raw.githubusercontent.com/DullCat-c/last-day-inc/downloads/";
    internal const string Asset="LastDayInc-win-x64.exe";
    internal static string Current {get{return Assembly.GetExecutingAssembly().GetName().Version.ToString(3);}}
    internal static string Hash(byte[] bytes) {
        using(var h=SHA256.Create())return BitConverter.ToString(h.ComputeHash(bytes)).Replace("-","").ToLowerInvariant();
    }
    internal static string PublicKey(){
        using(var file=Assembly.GetExecutingAssembly().GetManifestResourceStream("release.pub.xml"))
        using(var reader=new StreamReader(file))return reader.ReadToEnd().Trim();
    }
    internal static UpdateInfo Parse(byte[] json){
        if(json==null||json.Length>16384)throw new InvalidDataException("manifest");
        var m=new JavaScriptSerializer{MaxJsonLength=16384,RecursionLimit=4}.Deserialize<UpdateInfo>(Encoding.UTF8.GetString(json));
        if(m==null||!Regex.IsMatch(m.version??"",@"\A(0|[1-9][0-9]{0,4})(\.(0|[1-9][0-9]{0,4})){2}\z")
           ||m.size<65536||m.size>33554432||!Regex.IsMatch(m.sha256??"",@"\A[a-f0-9]{64}\z"))
            throw new InvalidDataException("metadata");
        var message="LastDayInc-win-x64\n"+m.version+"\n"+m.size.ToString(CultureInfo.InvariantCulture)+"\n"+m.sha256;
        using(var rsa=new RSACryptoServiceProvider(new CspParameters(24))){
            rsa.PersistKeyInCsp=false;
            rsa.FromXmlString(PublicKey());
            if(!rsa.VerifyData(Encoding.ASCII.GetBytes(message),CryptoConfig.MapNameToOID("SHA256"),Convert.FromBase64String(m.signature)))
                throw new InvalidDataException("signature");
        }
        return m;
    }
    internal static bool Newer(UpdateInfo m,string current){
        return new Version(m.version)>new Version(current);
    }
    internal static string PackageUrl(UpdateInfo m){
        return Releases+"/download/v"+m.version+"/"+Asset;
    }
    internal static void Validate(UpdateInfo m,byte[] file){
        if(file==null||file.Length!=m.size||Hash(file)!=m.sha256)throw new InvalidDataException("digest");
    }
    internal static bool Allowed(Uri u){
        if(!u.IsAbsoluteUri||u.Scheme!=Uri.UriSchemeHttps||!u.IsDefaultPort||u.UserInfo.Length!=0)return false;
        if(u.Host=="raw.githubusercontent.com")return u.AbsoluteUri==Mirror+"update.json"||u.AbsoluteUri==Mirror+Asset;
        return u.Host=="github.com"||u.Host=="release-assets.githubusercontent.com"||u.Host=="objects.githubusercontent.com"||u.Host=="github-releases.githubusercontent.com";
    }
    // .NET Framework uses the Windows proxy by default, but ignores HTTPS_PROXY.
    internal static IWebProxy EnvironmentProxy(string address,string exclusions){
        Uri proxy;
        if(!Uri.TryCreate(address,UriKind.Absolute,out proxy)||proxy.Scheme!=Uri.UriSchemeHttp
            ||proxy.UserInfo.Length!=0||proxy.AbsolutePath!="/"||proxy.Query.Length!=0||proxy.Fragment.Length!=0)return null;
        var bypass=new List<string>();
        foreach(var part in (exclusions??"").Split(',')){
            string host=part.Trim().ToLowerInvariant();
            if(host=="*")return new WebProxy();
            if(host.EndsWith(":443"))host=host.Substring(0,host.Length-4);
            host=host.TrimStart('*','.');
            if(host.Length>0)bypass.Add(@"^https://([a-z0-9-]+\.)*"+Regex.Escape(host)+@"(:443)?$");
        }
        return new WebProxy(proxy,false,bypass.ToArray());
    }
    internal static async Task<byte[]> Fetch(string url,int limit,CancellationToken cancel,Action onMirror=null){
        string backup=Mirror+(url==Manifest?"update.json":Asset);
        for(int attempt=0;;attempt++){
            cancel.ThrowIfCancellationRequested();
            using(var request=CancellationTokenSource.CreateLinkedTokenSource(cancel)){
                request.CancelAfter(TimeSpan.FromSeconds(limit<=16384?15:100));
                try{
                    return await Request(attempt==0?url:backup,limit,request.Token);
                }catch(Exception e){
                    cancel.ThrowIfCancellationRequested();
                    // Never retry malformed metadata, blocked hosts or integrity failures.
                    if(attempt>=2||(!(e is HttpRequestException)&&!(e is IOException)&&!(e is WebException)
                        &&!(e is OperationCanceledException)&&!request.IsCancellationRequested))throw;
                    if(attempt==0&&onMirror!=null)onMirror();
                }
            }
            if(attempt!=0)await Task.Delay(1000,cancel);
        }
    }
    static async Task<byte[]> Request(string url,int limit,CancellationToken cancel){
        var uri=new Uri(url);
        ServicePointManager.SecurityProtocol|=SecurityProtocolType.Tls12;
        using(var handler=new HttpClientHandler{AllowAutoRedirect=false,UseCookies=false})
        using(var client=new HttpClient(handler)){
            var proxy=EnvironmentProxy(Environment.GetEnvironmentVariable("HTTPS_PROXY"),Environment.GetEnvironmentVariable("NO_PROXY"));
            if(proxy!=null)handler.Proxy=proxy;
            client.DefaultRequestHeaders.UserAgent.ParseAdd("LastDayInc/"+Current);
            client.DefaultRequestHeaders.CacheControl=new System.Net.Http.Headers.CacheControlHeaderValue{NoCache=true};
            for(int i=0;i<6;i++){
                if(!Allowed(uri))throw new InvalidDataException("host");
                using(var res=await client.GetAsync(uri,HttpCompletionOption.ResponseHeadersRead,cancel)){
                    int code=(int)res.StatusCode;
                    if(code>=300&&code<400&&res.Headers.Location!=null){
                        uri=new Uri(uri,res.Headers.Location);
                        continue;
                    }
                    res.EnsureSuccessStatusCode();
                    if(res.Content.Headers.ContentLength>limit)throw new InvalidDataException("size");
                    using(var stream=await res.Content.ReadAsStreamAsync())
                    using(var memory=new MemoryStream())
                    using(cancel.Register(()=>stream.Dispose())){
                        byte[] buffer=new byte[32768];
                        int read;
                        while((read=await stream.ReadAsync(buffer,0,buffer.Length,cancel))>0){
                            if(memory.Length+read>limit)throw new InvalidDataException("size");
                            memory.Write(buffer,0,read);
                        }
                        return memory.ToArray();
                    }
                }
            }
        }
        throw new InvalidDataException("redirect");
    }

    // Only the caller's executable is replaced. A release cannot specify a path or command.
    internal static string Install(string target,UpdateInfo m,byte[] payload,string runningVersion){
        Validate(m,payload);
        if(!Newer(m,runningVersion)||FileVersionInfo.GetVersionInfo(target).FileVersion!=runningVersion+".0")
            throw new InvalidDataException("version");
        var temp=target+"."+Guid.NewGuid().ToString("N")+".tmp";
        var backup=target+".v"+runningVersion+".bak";
        if(File.Exists(backup))backup=backup+"."+Guid.NewGuid().ToString("N")+".bak";
        try{
            using(var f=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                f.Write(payload,0,payload.Length);
                f.Flush(true);
            }
            Validate(m,File.ReadAllBytes(temp));
            if(FileVersionInfo.GetVersionInfo(temp).FileVersion!=m.version+".0")throw new InvalidDataException("file version");
            File.Move(target,backup);
            try{File.Move(temp,target);}
            catch{
                if(!File.Exists(target))File.Move(backup,target);
                throw;
            }
            return backup;
        }finally{if(File.Exists(temp))File.Delete(temp);}
    }
}

internal sealed class UpdateManager {
    readonly Action<string> report;
    UpdateInfo release;
    byte[] package;
    bool checking;
    string phase="idle",label="启动时自动检查，有新版时下载并在正常退出后安装。";
    internal bool Automatic {get;private set;}
    internal bool Ready {get{return package!=null;}}
    internal UpdateManager(Action<string> send,bool automatic){
        report=send;Automatic=automatic;
    }
    internal void SetAuto(bool enabled){
        Automatic=enabled;
        if(!enabled&&!checking&&!Ready){phase="idle";label="自动更新已关闭，可以手动检查。";}
        Send();
        if(enabled&&!Ready)Check();
    }
    internal void Send(){
        report(new JavaScriptSerializer().Serialize(new{phase=phase,label=label,auto=Automatic,version=Updates.Current}));
    }
    void Show(string state,string text){phase=state;label=text;Send();}
    internal async void Check(){
        if(checking||Ready){Send();return;}
        checking=true;
        try {
            Show("checking","正在向 GitHub 查询最新正式版…");
            using(var timer=new CancellationTokenSource(TimeSpan.FromSeconds(240))){
                var bytes=await Updates.Fetch(Updates.Manifest,16384,timer.Token,
                    ()=>Show("checking","发布页连接失败，正在从 GitHub 下载分支检查更新…"));
                var next=Updates.Parse(bytes);
                if(!Updates.Newer(next,Updates.Current)){Show("current","已是最新正式版，可以继续经营。");return;}
                Show("downloading","正在下载 v"+next.version+"，下载完成后将校验文件。");
                var data=await Updates.Fetch(Updates.PackageUrl(next),next.size,timer.Token,
                    ()=>Show("downloading","附件连接失败，正在从 GitHub 下载分支获取同一版本…"));
                Updates.Validate(next,data);
                release=next;package=data;
                Show("ready","v"+next.version+" 校验通过。可立即重启，也可在正常退出时自动安装。");
            }
        }catch(InvalidDataException){Show("error","更新资料或文件校验失败，已保留当前版本。");}
        catch(CryptographicException){Show("error","无法确认更新签名，已停止安装。");}
        catch(Exception){Show("error","暂时无法检查或下载更新。游戏仍可离线使用。");}
        finally{checking=false;}
    }
    internal void Apply(){
        if(!Ready)throw new InvalidOperationException();
        Updates.Install(Assembly.GetExecutingAssembly().Location,release,package,Updates.Current);
        package=null;
    }
}
