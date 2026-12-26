using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("这公司迟早要完")]
[assembly: AssemblyProduct("这公司迟早要完")]
[assembly: AssemblyVersion("1.5.0.0")]

static class Launcher {
    internal static string Data;
    internal static string Lib;
    internal static bool Checking,Restart;
    internal const string Title = "这公司迟早要完";
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    static void Unpack(string file, string folder) {
        string dest = Path.Combine(folder, file);
        using (var input = Assembly.GetExecutingAssembly().GetManifestResourceStream(file))
        using (var bytes = new MemoryStream()) {
            input.CopyTo(bytes);
            var blob = bytes.ToArray();
            if (!File.Exists(dest) || !File.ReadAllBytes(dest).SequenceEqual(blob))
                File.WriteAllBytes(dest, blob);
        }
    }
    static Assembly Resolve(object sender, ResolveEventArgs request) {
        string name = new AssemblyName(request.Name).Name;
        if (name == "Microsoft.Web.WebView2.WinForms" || name == "Microsoft.Web.WebView2.Core")
            return Assembly.LoadFrom(Path.Combine(Lib, name + ".dll"));
        return null;
    }
    internal static void Fail(Exception ex) {
        Environment.ExitCode = 1;
        if(Checking) File.WriteAllText("desktop-failure.txt", ex.ToString());
        else MessageBox.Show("游戏启动失败，请检查本机 Microsoft Edge WebView2 运行时，或使用单文件网页版。\n\n" + ex.Message, Title);
    }
    [STAThread]
    static void Main(string[] args) {
        Checking = args.Length==1 && args[0]=="--verify";
        Data = Checking ? Path.GetFullPath("verify-app") : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"LastDayInc");
        Lib = Path.Combine(Data,"runtime-1.0.2903.40");
        bool owns;
        using (var unique = new Mutex(true, Checking ? "LastDayInc.Test" : "LastDayInc.Game", out owns)) {
            if(!owns) { if(!Checking) MessageBox.Show("公司已经开门啦，请切换到现有窗口。",Title); return; }
            try {
                Directory.CreateDirectory(Lib);
                Directory.CreateDirectory(Path.Combine(Data,"web"));
                foreach(string name in new[]{"Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll","WebView2Loader.dll","LICENSE.txt","NOTICE.txt"})
                    Unpack(name, Lib);
                Unpack("index.html",Path.Combine(Data,"web"));
                AppDomain.CurrentDomain.AssemblyResolve += Resolve;
                SetProcessDPIAware();
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Start();
                unique.ReleaseMutex();
            } catch(Exception ex) { Fail(ex); }
        }
        if(Restart){
            try{System.Diagnostics.Process.Start(Assembly.GetExecutingAssembly().Location);}
            catch{MessageBox.Show("已更新。请手动重新打开游戏。",Title);}
        }
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Start() {
        CoreWebView2Environment.SetLoaderDllFolderPath(Lib);
        Application.Run(new GameWindow());
    }
}
class GameWindow : Form {
    WebView2 view = new WebView2();
    bool quitting,ready,restartRequested,closed;
    UpdateManager updates;
    FormWindowState last;
    public GameWindow() {
        Text=Launcher.Title;
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor=Color.FromArgb(153,215,255);
        StartPosition=FormStartPosition.CenterScreen;
        MinimumSize=new Size(920,620);
        var area=Screen.PrimaryScreen.WorkingArea;
        using(var g=CreateGraphics()){
            double ui=Math.Min(2.0,g.DpiX/96);
            ClientSize=new Size(Math.Min((int)(1440*ui),area.Width-70),Math.Min((int)(900*ui),area.Height-90));
        }
        if(Launcher.Checking){ Opacity=0;ShowInTaskbar=false;ClientSize=new Size(1280,800); }
        else if(area.Width<=1536)WindowState=FormWindowState.Maximized;
        view.Dock=DockStyle.Fill;
        view.DefaultBackgroundColor=BackColor;
        Controls.Add(view);
        Load+=Init;
        Resize+=(o,a)=>{if(ready)Fit();};
        FormClosing+=Shutdown;
    }
    void Fit() {
        if(WindowState==FormWindowState.Minimized || ClientSize.Width<100) return;
        using(var g=CreateGraphics()){
            double scale=Math.Min(ClientSize.Width/1380.0,ClientSize.Height/840.0);
            view.ZoomFactor=Math.Max(.28, Math.Max(.78, Math.Min(2.5,scale))*96.0/g.DpiX);
        }
    }
    async void Init(object sender, EventArgs e) {
        try {
            var env=await CoreWebView2Environment.CreateAsync(null, Path.Combine(Launcher.Data,"profile"));
            await view.EnsureCoreWebView2Async(env);
            var w=view.CoreWebView2;
            w.Settings.AreDefaultContextMenusEnabled=false;
            w.Settings.IsStatusBarEnabled=false;
            w.Settings.IsZoomControlEnabled=false;
            w.Settings.AreBrowserAcceleratorKeysEnabled=false;
            w.Settings.AreDevToolsEnabled=false;
            w.SetVirtualHostNameToFolderMapping("office.localhost",Path.Combine(Launcher.Data,"web"), CoreWebView2HostResourceAccessKind.Deny);
            w.NavigationStarting+=(o,a)=>{if(!a.Uri.StartsWith("https://office.localhost/",StringComparison.OrdinalIgnoreCase))a.Cancel=true;};
            w.NewWindowRequested+=(o,a)=>a.Handled=true;
            w.ContainsFullScreenElementChanged+=(o,a)=>{
                if(w.ContainsFullScreenElement){last=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;WindowState=FormWindowState.Maximized;}
                else{FormBorderStyle=FormBorderStyle.Sizable;WindowState=last;}
            };
            w.WebMessageReceived+=(o,a)=>{
                if(a.Source!="https://office.localhost/index.html"||updates==null||quitting)return;
                string msg;
                try{msg=a.TryGetWebMessageAsString();}catch{return;}
                if(msg=="status")updates.Send();
                if(Launcher.Checking)return;
                if(msg=="check")updates.Check();
                if(msg=="auto"||msg=="manual"){
                    try{
                        string path=Path.Combine(Launcher.Data,"manual-updates.txt");
                        if(msg=="auto")File.Delete(path);
                        else File.WriteAllText(path,"manual");
                        updates.SetAuto(msg=="auto");
                    }catch{MessageBox.Show("无法保存更新偏好。",Launcher.Title);}
                }
                if(msg=="install"&&updates.Ready){restartRequested=true;Close();}
                if(msg=="releases"){
                    try{System.Diagnostics.Process.Start(Updates.Releases+"/latest");}catch{}
                }
            };
            w.NavigationCompleted+=Loaded;
            w.Navigate("https://office.localhost/index.html");
        } catch(Exception ex){ Launcher.Fail(ex); Close(); }
    }
    async void Loaded(object sender, CoreWebView2NavigationCompletedEventArgs e) {
        try {
            if(!e.IsSuccess)throw new InvalidOperationException(e.WebErrorStatus.ToString());
            ready=true;
            Fit();
            bool automatic=!File.Exists(Path.Combine(Launcher.Data,"manual-updates.txt"));
            updates=new UpdateManager(json=>{
                if(!quitting&&!IsDisposed&&view.CoreWebView2!=null){
                    try{view.CoreWebView2.PostWebMessageAsJson(json);}catch{}
                }
            },automatic);
            updates.Send();
            if(!Launcher.Checking){
                if(automatic)updates.Check();
                return;
            }
            await Task.Delay(1100);
            var w=view.CoreWebView2;
            var report=await w.ExecuteScriptAsync(@"(()=>{let c=document.querySelector('#office');if(!c||!c.getContext('webgl2'))return false;if(document.querySelector('#identityForm')){document.querySelector('#bossInput').value='验证老板';document.querySelector('#companyInput').value='新事业';document.querySelector('#signUp').click()}document.querySelector('nav [data-go=projects]').click();return document.querySelector('#caption').textContent==='项目中心'&&document.querySelector('#firm').textContent==='新事业'&&localStorage.length>=2;})()");
            if(report!="true")throw new Exception("WebView test failed: "+report);
            await w.ExecuteScriptAsync("document.querySelector('[data-go=close]').click()");
            string settings=await w.ExecuteScriptAsync(@"(()=>{document.querySelector('[data-go=settings]').click();return document.querySelector('#updateRow').textContent.includes('"+Updates.Current+@"')&&!!document.querySelector('[data-go=updateCheck]')})()");
            if(settings!="true")throw new Exception("Desktop updates UI failed: "+settings);
            await Task.Delay(450);
            using(var file=File.Create("desktop-shot.png"))await w.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
            File.WriteAllText("desktop-success.txt", "OK");
            Close();
        } catch(Exception ex){Launcher.Fail(ex);Close();}
    }
    async void Shutdown(object sender, FormClosingEventArgs e) {
        if(!ready||closed)return;
        e.Cancel=true;
        if(quitting)return;
        quitting=true;
        bool flushed=false;
        try{
            var save=view.CoreWebView2.ExecuteScriptAsync("window.saveBeforeExit && window.saveBeforeExit()");
            if(await Task.WhenAny(save,Task.Delay(2500))==save)flushed=await save=="true";
        }catch{}
        if(updates!=null&&updates.Ready&&(restartRequested||updates.Automatic)&&!Launcher.Checking){
            if(flushed){
                try{updates.Apply();Launcher.Restart=restartRequested;}
                catch{MessageBox.Show("无法写入游戏目录，更新未完成。请将游戏放在可写目录，或从发布页手动下载。",Launcher.Title);}
            }else if(restartRequested){
                quitting=false;restartRequested=false;
                MessageBox.Show("尚未确认存档成功，已取消重启和更新。",Launcher.Title);
                return;
            }
        }
        closed=true;
        BeginInvoke(new Action(Close));
    }
}
