const {Plugin, ItemView}=require('obsidian');
const {normalize}=require('./eye');
const {EyeDisplay}=require('./view');
const {translate}=require('./i18n');
const VIEW='ascii-eye-view';
class EyeView extends ItemView {
 constructor(leaf,plugin){super(leaf);this.plugin=plugin}
 getViewType(){return VIEW} getDisplayText(){return 'ASCII Eye'} getIcon(){return 'eye'}
 async onOpen(){this.contentEl.classList.add('ascii-eye-view');this.root=this.contentEl.createDiv();this.display=new EyeDisplay(this.root,this.plugin.settings,s=>this.plugin.updateSettings(s,this));}
 async onClose(){if(this.display){this.display.destroy();this.display=null}if(this.root){this.root.remove();this.root=null}}
}
module.exports=class EyePlugin extends Plugin {
 async onload(){const raw=await this.loadData();this.settings=normalize(raw===null?{language:'en'}:raw);this.pendingSave=raw&&Object.hasOwn(raw,'mood')?{...this.settings}:null;this.saveTimer=null;this.saving=null;if(this.pendingSave)this.flushSettings();this.registerView(VIEW,leaf=>new EyeView(leaf,this));const name=translate(this.settings.language,'Открыть ASCII Eye');this.ribbon=this.addRibbonIcon('eye',name,()=>this.activate());this.addCommand({id:'open',name:translate(this.settings.language,'Открыть глаз'),callback:()=>this.activate()});}
 // Obsidian owns the registered command name; it is localized on the next reload.
 updateSettings(settings,source){this.settings=normalize(settings);const name=translate(this.settings.language,'Открыть ASCII Eye');if(this.ribbon){this.ribbon.setAttribute('aria-label',name);this.ribbon.setAttribute('title',name)}for(const leaf of this.app.workspace.getLeavesOfType(VIEW)){const view=leaf.view;if(view!==source&&view.display){view.display.settings={...this.settings};view.display.syncControls();view.display.draw()}}this.pendingSave={...this.settings};clearTimeout(this.saveTimer);this.saveTimer=setTimeout(()=>{this.saveTimer=null;this.flushSettings()},250)}
 flushSettings(){
  if(this.saving)return this.saving;
  if(!this.pendingSave)return Promise.resolve();
  const snapshot=this.pendingSave;this.pendingSave=null;
  let failed=false;
  this.saving=Promise.resolve().then(()=>this.saveData(snapshot)).catch(error=>{failed=true;if(!this.pendingSave)this.pendingSave=snapshot;console.error(translate(this.settings.language,'ASCII Eye: не удалось сохранить настройки'),error)}).then(()=>{this.saving=null;if(this.pendingSave&&!this.saveTimer&&(!failed||this.pendingSave!==snapshot))return this.flushSettings()});
  return this.saving;
 }
 async activate(){let leaf=this.app.workspace.getLeavesOfType(VIEW)[0];if(!leaf){leaf=this.app.workspace.getLeaf('tab');await leaf.setViewState({type:VIEW,active:true})}this.app.workspace.revealLeaf(leaf)}
 async onunload(){clearTimeout(this.saveTimer);this.saveTimer=null;await this.flushSettings();}
};
