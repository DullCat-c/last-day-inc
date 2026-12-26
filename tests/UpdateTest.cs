using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Text;
using System.Threading;
[assembly:AssemblyVersion("1.4.0.0")]
class TestClient {
    static void Require(bool ok,string message){if(!ok)throw new Exception(message);}
    static void Reject(Action task){
        try{task();}catch(InvalidDataException){return;}
        throw new Exception("Damage was not detected");
    }
    static int Main(string[] args){
        try{
            var live=args[0]=="--live";
            var cancel=new CancellationTokenSource(TimeSpan.FromSeconds(240)).Token;
            var github=new Uri(Updates.Manifest);
            var proxy=Updates.EnvironmentProxy("http://localhost:3128","localhost,.githubusercontent.com,other.example.org");
            Require(proxy.GetProxy(github).Port==3128&&proxy.IsBypassed(new Uri(Updates.Mirror)),"proxy rules");
            Require(Updates.EnvironmentProxy(null,null)==null&&Updates.EnvironmentProxy("http://localhost:3128","*").IsBypassed(github),"system proxy defaults");
            Require(Updates.Allowed(new Uri(Updates.Mirror+Updates.Asset))&&Updates.Allowed(new Uri(Updates.Mirror+"update.json"))
                &&!Updates.Allowed(new Uri(Updates.Mirror+"unrelated.exe")),"mirror path restrictions");
            Action mirror=()=>Console.WriteLine("Using GitHub downloads mirror.");
            var json=live?Updates.Fetch(Updates.Manifest,16384,cancel,mirror).GetAwaiter().GetResult():File.ReadAllBytes(Path.Combine(args[0],"update.json"));
            var m=Updates.Parse(json);
            var data=live?Updates.Fetch(Updates.PackageUrl(m),m.size,cancel,mirror).GetAwaiter().GetResult():File.ReadAllBytes(Path.Combine(args[0],Updates.Asset));
            Updates.Validate(m,data);
            Require(Updates.Newer(m,"1.4.0")&&!Updates.Newer(m,m.version)&&!Updates.Newer(m,"80.0.0"),"version gates");
            Require(!Updates.Allowed(new Uri("http://github.com/"))&&!Updates.Allowed(new Uri("https://github.com.example.org/")),"redirect restrictions");
            Reject(()=>Updates.Parse(Encoding.UTF8.GetBytes(Encoding.UTF8.GetString(json).Replace(m.version,"70.0.0"))));
            var exe=Assembly.GetExecutingAssembly().Location;
            var original=Updates.Hash(File.ReadAllBytes(exe));
            data[199]^=1;
            Reject(()=>Updates.Install(exe,m,data,"1.4.0"));
            Require(original==Updates.Hash(File.ReadAllBytes(exe)),"original after bad package");
            data[199]^=1;
            var backup=Updates.Install(exe,m,data,"1.4.0");
            Require(original==Updates.Hash(File.ReadAllBytes(backup)),"backup");
            Updates.Validate(m,File.ReadAllBytes(exe));
            Console.WriteLine("Passed: "+(live?"GitHub":"local")+" manifest v"+m.version+", signed metadata, version gates, damaged file refusal, running EXE replacement and backup. SHA256 "+m.sha256);
            return 0;
        }catch(Exception e){Console.Error.WriteLine(e);return 1;}
    }
}
