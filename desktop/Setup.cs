using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;
using System.Diagnostics;

static class Setup {
    [STAThread]
    static void Main() {
        Application.EnableVisualStyles();
        try {
            var root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Moneyball FM","Versions");
            if(MessageBox.Show(
                "Install Moneyball for this Windows account and open it now?\n\n"+
                "Adds Moneyball FM to Start. Uses the Microsoft Edge WebView2 Runtime for offline access.\n\n"+
                "Application folder\n"+root+"\n\nKeep your project files separately in a private folder. Earlier versions remain available.",
                "Moneyball  ·  Local desktop preview",MessageBoxButtons.OKCancel,MessageBoxIcon.Information)!=DialogResult.OK)return;
            var start=Environment.GetFolderPath(Environment.SpecialFolder.Programs);
            Directory.CreateDirectory(start);
            string exe;
            using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("desktop.zip")) {
                exe=Extract(stream,root);
            }
            dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
            dynamic shortcut=shell.CreateShortcut(Path.Combine(start,"Moneyball FM.lnk"));
            shortcut.TargetPath=exe;
            shortcut.WorkingDirectory=Path.GetDirectoryName(exe);
            shortcut.IconLocation=exe+",0";
            shortcut.Save();
            Process.Start(exe);
        } catch(Exception e) {
            MessageBox.Show("Could not finish setup. Try extracting the portable ZIP instead.\n\n"+e.Message,
                "Moneyball",MessageBoxButtons.OK,MessageBoxIcon.Warning);
        }
    }
    public static string Extract(Stream stream,string root) {
        // Never redirect a shortcut to a partial install or overwrite a running version.
        var folder=Path.Combine(root,DateTime.UtcNow.ToString("yyyyMMdd-HHmmss")+"-"+Guid.NewGuid().ToString("N").Substring(0,8));
        using(var zip=new ZipArchive(stream,ZipArchiveMode.Read))zip.ExtractToDirectory(folder);
        var exe=Path.Combine(folder,"Moneyball.exe");
        if(!File.Exists(exe)||!File.Exists(Path.Combine(folder,"www","index.html")))throw new InvalidDataException();
        return exe;
    }
}
