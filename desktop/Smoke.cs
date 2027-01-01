using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

// Compiled into a separate test executable only. No automation bridge ships.
static class Smoke {
    static string log, copy=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"test.moneyball.json");
    static bool complete;
    public static void Finish(string msg,int code) {
        File.WriteAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"smoke.log"),log+"\n"+msg);
        Environment.Exit(code);
    }
    public static void Download(CoreWebView2DownloadStartingEventArgs e) {
        e.ResultFilePath=copy;
        e.Cancel=false;
        e.DownloadOperation.StateChanged+=(s,a)=>{
            if(((CoreWebView2DownloadOperation)s).State==CoreWebView2DownloadState.Completed)complete=true;
        };
    }
    static async Task Wait(CoreWebView2 core,string check) {
        for(int i=0;i<100;i++){
            if(await core.ExecuteScriptAsync("!!("+check+")")=="true")return;
            await Task.Delay(100);
        }
        throw new Exception(check+" "+await core.ExecuteScriptAsync("document.body.innerText.slice(0,500)"));
    }
    static async Task Click(CoreWebView2 core,string name) {
        string button="Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim().startsWith('"+name+"')||b.getAttribute('aria-label')==='"
            +name+"')";
        await Wait(core,button);
        await core.ExecuteScriptAsync(button+".click()");
    }
    public static async Task Run(CoreWebView2 core) {
        log=await core.ExecuteScriptAsync("[location.origin,typeof showOpenFilePicker,typeof showSaveFilePicker,document.querySelector('main').dataset.close]");
        await Click(core,"Try a practice market");
        await Click(core,"Import market");
        await Wait(core,"document.querySelector('article') && document.querySelector('main').dataset.close==='unsaved'");
        await Click(core,"Project files");
        await Click(core,"Download");
        for(int i=0;i<100&&!complete;i++)await Task.Delay(100);
        if(!complete)throw new Exception("Missing download. "+await core.ExecuteScriptAsync("document.body.innerText.slice(0,300)"));
        log+="\nProject bytes "+new FileInfo(copy).Length;
        var data=Convert.ToBase64String(File.ReadAllBytes(copy));
        await core.ExecuteScriptAsync("(()=>{const dt=new DataTransfer();dt.items.add(new File([Uint8Array.from(atob('"+data+"'),c=>c.charCodeAt(0))],'test.json'));const el=document.querySelector('input[accept=\".json\"]');el.files=dt.files;el.dispatchEvent(new Event('change',{bubbles:true}))})()");
        await Click(core,"Discard and replace");
        await Wait(core,"document.body.innerText.includes('Project verified and reopened.') && document.querySelector('main').dataset.close==='clean'");
        await Click(core,"Market charts");
        await Click(core,"Volume vs quality");
        await Wait(core,"document.querySelector('dialog canvas')?.width>0 && document.querySelector('dialog').innerText.includes('24 of 24 eligible plotted')");
        await Click(core,"Goals vs expectation");
        await Wait(core,"document.querySelector('dialog').innerText.includes('Goals minus expected')");
        await Click(core,"Close");
        await Wait(core,"!document.querySelector('dialog')");
        await Click(core,"Test a budget");
        await Wait(core,"document.querySelector('dialog')?.innerText.includes('Best rate by transfer cap')");
        await Click(core,"Close");
        await Wait(core,"!document.querySelector('dialog') && document.querySelector('main').dataset.close==='clean'");
        await Click(core,"Explorer");
        await Wait(core,"document.querySelector('tbody [data-row]')");
        await Click(core,"Select Emil Ramos");
        await Click(core,"Compare with my squad");
        await Click(core,"Import squad stats");
        await core.ExecuteScriptAsync("(()=>{const dt=new DataTransfer();dt.items.add(new File(['Player,Club,Minutes,NP-xG\\nStarter,Harbour,1800,12.20\\nReserve,Harbour,1350,5.40'],'team.csv'));const el=document.querySelector('dialog input[type=file]');el.files=dt.files;el.dispatchEvent(new Event('change',{bubbles:true}))})()");
        string multi="Array.from(document.querySelectorAll('dialog label')).find(l=>l.innerText.includes('Select several players'))";
        await Wait(core,multi);
        await core.ExecuteScriptAsync(multi+".click()");
        for(int i=0;i<2;i++){
            await core.ExecuteScriptAsync("document.querySelectorAll('dialog section[aria-label=\"Select squad players\"] input[type=checkbox]')["+i+"].click()");
            await Wait(core,"document.querySelectorAll('dialog input[type=radio]').length==="+(i+1));
        }
        await core.ExecuteScriptAsync("document.querySelector('dialog input[type=radio]').click();const select=document.querySelector('dialog select');select.value='same';select.dispatchEvent(new Event('change',{bubbles:true}))");
        await Click(core,"Attach 2 selected");
        await Click(core,"Compare with Reserve · Row 2");
        await Wait(core,"document.querySelector('button[aria-label=\"Selected Reserve · Row 2\"]')");
        Finish("PASS practice, download, verified reopen, market charts, budget preview, Explorer, multi-player squad",0);
    }
}
