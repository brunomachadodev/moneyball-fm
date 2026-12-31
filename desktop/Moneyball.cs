using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

sealed class Moneyball : Form {
    const string Origin = "https://moneyball.invalid";
    const string Home = Origin + "/index.html";
    readonly WebView2 view = new WebView2();
    bool loaded, checking, approved;
    int downloading;

    static void CheckAssets(string folder) {
        using(var list=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("assets.list")))
        using(var sha=SHA256.Create()) {
            string line;
            while((line=list.ReadLine())!=null) {
                var path=Path.Combine(folder,line.Substring(65));
                if(!File.Exists(path) || BitConverter.ToString(sha.ComputeHash(File.ReadAllBytes(path))).Replace("-","")!=line.Substring(0,64))
                    throw new InvalidDataException("Incomplete package. Extract the entire ZIP or run setup again.");
            }
        }
    }

    [STAThread]
    static void Main() {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Moneyball());
    }

    Moneyball() {
        Text = "Moneyball  ·  Striker recruitment";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        Size = new Size(1350,900);
        MinimumSize = new Size(640,480);
        WindowState = FormWindowState.Maximized;
        view.Dock = DockStyle.Fill;
        view.DefaultBackgroundColor = Color.FromArgb(248,248,243);
        view.CreationProperties = new CoreWebView2CreationProperties {
            UserDataFolder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Moneyball FM", "WebView"),
            IsInPrivateModeEnabled = true
        };
        Controls.Add(view);
        Shown += Start;
        FormClosing += ConfirmClose;
    }

    async void Start(object sender, EventArgs args) {
        try {
            var folder = Path.Combine(Application.StartupPath,"www");
            CheckAssets(folder);
            await view.EnsureCoreWebView2Async(null);
            var core = view.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsWebMessageEnabled = false;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.IsPasswordAutosaveEnabled = false;
            core.Settings.IsGeneralAutofillEnabled = false;
            core.SetVirtualHostNameToFolderMapping("moneyball.invalid",folder,CoreWebView2HostResourceAccessKind.Deny);
            core.NavigationStarting += (s,e) => { if(loaded || e.Uri!=Home) e.Cancel=true; };
            core.NewWindowRequested += (s,e) => e.Handled=true;
            core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (s,e) => {
                string url=e.Request.Uri;
                if(!(url.StartsWith(Origin+"/",StringComparison.Ordinal) ||
                     url.StartsWith("blob:"+Origin+"/",StringComparison.Ordinal)))
                    e.Response=core.Environment.CreateWebResourceResponse(null,403,"Offline","");
            };
            core.DownloadStarting += SaveCopy;
            core.NavigationCompleted += async (s,e) => {
                if(loaded || IsDisposed) return;
                if(!e.IsSuccess) { Fail("Unable to open the packaged interface."); return; }
                loaded=true;
                try {
                    for(int i=0;i<100;i++) {
                        if(await core.ExecuteScriptAsync("!!document.querySelector('main[data-close]')")=="true")break;
                        if(i==99){Fail("The interface could not start. Extract the complete package again.");return;}
                        await Task.Delay(50);
                    }
#if SMOKE
                    await Smoke.Run(core);
#endif
                } catch(Exception err) { if(!IsDisposed) Fail(err.Message); }
            };
            core.Navigate(Home);
        } catch(Exception ex) {
            if(!IsDisposed) Fail("Check that Microsoft Edge WebView2 Runtime is installed and the full folder is present.\n\n"+ex.Message);
        }
    }

    void Fail(string reason) {
#if SMOKE
        Smoke.Finish("ERROR "+reason,1);
#else
        MessageBox.Show(this,reason,"Moneyball could not start",MessageBoxButtons.OK,MessageBoxIcon.Warning);
        approved=true;
        Close();
#endif
    }

    void SaveCopy(object sender, CoreWebView2DownloadStartingEventArgs e) {
        e.Cancel=true;
        e.Handled=true;
        if(!e.DownloadOperation.Uri.StartsWith("blob:"+Origin+"/",StringComparison.Ordinal))return;
        downloading++;
        var wait=e.GetDeferral();
        BeginInvoke(new Action(()=>{
            try {
#if SMOKE
                Smoke.Download(e);
#else
                using(var dialog=new SaveFileDialog {
                    Title="Download a new project copy", OverwritePrompt=false,
                    FileName=Path.GetFileName(e.ResultFilePath),
                    Filter="Moneyball project (*.json)|*.json", DefaultExt="json"
                }) {
                    dialog.FileOk+=(s,args)=>{
                        if(!File.Exists(dialog.FileName) && Path.GetExtension(dialog.FileName).Equals(".json",StringComparison.OrdinalIgnoreCase))return;
                        args.Cancel=true;
                        MessageBox.Show(this,"Choose a new filename ending in .json. Existing files are kept.","Moneyball");
                    };
                    if(dialog.ShowDialog(this)!=DialogResult.OK)return;
                    e.ResultFilePath=dialog.FileName;
                    e.Cancel=false;
                }
#endif
                e.DownloadOperation.StateChanged+=DownloadState;
            } catch(Exception) {
                e.Cancel=true;
            } finally {
                if(e.Cancel) {
                    downloading--;
                    ReportDownload("Download canceled. Save or download again to keep a copy.");
                }
                wait.Complete();
            }
        }));
    }

    void ReportDownload(string message) {
        if(!IsDisposed)Text="Moneyball  ·  "+message;
    }

    void DownloadState(object sender,object args) {
        var operation=(CoreWebView2DownloadOperation)sender;
        if(operation.State==CoreWebView2DownloadState.InProgress)return;
        operation.StateChanged-=DownloadState;
        downloading--;
        ReportDownload(operation.State==CoreWebView2DownloadState.Completed ?
            "Download complete. Verify the copy in Project files." : "Download interrupted. Save again.");
    }

    async void ConfirmClose(object sender, FormClosingEventArgs e) {
        if(approved || !loaded)return;
        e.Cancel=true;
        if(checking)return;
        checking=true;
        string state="unknown";
        try {
            state=await view.CoreWebView2.ExecuteScriptAsync("document.querySelector('main')?.dataset.close");
        } catch(Exception) { /* Treat an unresponsive document as unsaved. */ }
        if(IsDisposed)return;
        checking=false;
        if(downloading>0 || state=="\"writing\""){
            MessageBox.Show(this,"Wait for saving to finish before closing.","Saving project");
            return;
        }
        if(state!="\"clean\"" && MessageBox.Show(this,
            "Changes may be lost. Return to Moneyball to save your work.\n\nClose without saving?",
            "Moneyball",MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;
        approved=true;
        BeginInvoke(new Action(Close));
    }
}
