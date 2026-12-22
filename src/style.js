export const css = `
:host{display:flex;flex-direction:column;height:100%;container-type:inline-size;--ink:#192740;--muted:#586981;--line:#dce3ed;--paper:white;--soft:#f4f7fd;--purple:#42366a;--link:#354dc1;--orange:#f87000;--accent:var(--purple);--tint:#f1eef8;--green:#00734d;--red:#b12842;color:var(--ink);font:15px/1.5 system-ui,sans-serif}
:host([dark]){--ink:#eef2ff;--muted:#b3bfdb;--line:#38435b;--paper:#202738;--soft:#171f30;--accent:#e1d9ff;--link:#bcc8ff;--tint:var(--purple);--green:#61e5ac;--red:#ff92a1}
*{box-sizing:border-box}
header,.scope,button{display:flex;align-items:center;gap:10px}
header{margin-bottom:18px;font-size:20px;letter-spacing:-.5px}
i{display:grid;place-items:center;height:38px;font:18px/36px system-ui;letter-spacing:1px;background:var(--purple);color:var(--orange);text-align:center;width:38px;border-radius:11px}
small{font:600 12px system-ui;letter-spacing:0;color:var(--accent);background:var(--tint);padding:5px 10px;border-radius:20px}
button{cursor:pointer;color:var(--link);font:600 14px system-ui;border:1px solid var(--line);background:var(--paper);border-radius:10px;padding:10px 15px;text-align:left}
button:hover{border-color:var(--accent);background:var(--tint)}
#reset,.scope span,.suggest span,#close{margin-left:auto}
main{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;flex:1;min-height:0;grid-template-rows:100%}
section,aside,dialog{background:var(--paper);border-radius:18px;border:1px solid var(--line);overflow:auto;color:var(--ink)}
section{display:flex;flex-direction:column;overflow:hidden}
.scope{padding:16px 22px;border-bottom:1px solid var(--line);font-size:13px;color:var(--muted)}
.scope b,aside b{color:var(--ink)}
#log{position:relative;flex:1;overflow:auto;padding:20px clamp(12px,3cqw,40px);overflow-wrap:anywhere}
.start{max-width:540px;margin:clamp(8px,6vh,70px) auto}
.label{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;font-weight:700;color:var(--muted);margin-bottom:8px}
.start .label{color:var(--accent)}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(24px,3.3cqw,36px);letter-spacing:-1.3px;line-height:1.2}
.start p{margin:10px 0 24px;color:var(--muted)}
.suggest,.ask{width:100%;margin-top:10px;padding:16px;line-height:1.45}
.suggest:first-of-type,.ask{background:var(--tint);border-color:transparent}
.suggest span{font-size:18px}
.ask{margin-top:24px;justify-content:center}
#composer{margin:0 14px 14px;border:1px solid var(--line);border-radius:14px;overflow:hidden;flex:none}
#composer:focus-within{border-color:var(--accent)}
.user{margin:8px 0 18px auto;background:var(--purple);color:white;padding:12px 16px;border-radius:16px 16px 3px 16px;width:fit-content;max-width:90%}
.reply{margin-bottom:22px}
.reply p{margin:4px 0 12px}
.reply h3+p{font-size:13px;color:var(--muted)}
table{border-spacing:0;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
th,td{padding:5px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
th{background:var(--soft);font-size:12px;color:var(--muted)}
td:first-child:has([aria-current=true]),.suggest:first-of-type,.ask{box-shadow:inset 4px 0 var(--orange)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
tr:has([aria-current=true]){background:var(--tint)}
a{color:var(--link);font-weight:600;text-underline-offset:3px}
.up,.down{font-weight:650;color:var(--green)}
.down{color:var(--red)}
aside,dialog{padding:24px;font-size:14px;color:var(--muted)}
dialog{width:min(340px,94vw)}
dialog::backdrop{background:#101f4066}
.avatar{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--tint);font-size:23px;color:var(--accent);font-weight:650;margin:22px 0 10px}
h2,.metric{color:var(--ink);letter-spacing:-.6px}
hr{border:0;border-top:1px solid var(--line);margin:22px 0}
.metric{font-size:32px;font-weight:650}
.metric b{font-size:15px;letter-spacing:0}
.bar{background:var(--soft);margin:14px 0 5px}
.bar div{height:7px;border-radius:6px;background:var(--orange)}
.prior div{background:var(--accent)}
.waiting{display:flex;align-items:center;gap:10px;color:var(--muted)}
.waiting:before{content:'';width:16px;height:16px;border:2px solid var(--line);border-top-color:var(--orange);border-radius:50%;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.waiting:before{animation:none}}
@container(max-width:780px){main{grid-template-columns:1fr}aside{display:none}}
@container(max-width:500px){header{font-size:16px;gap:6px;margin-bottom:10px}button{padding:8px;font-size:13px}small{font-size:10px;padding:4px}.scope{padding:10px;font-size:12px;gap:4px}td,th{padding:9px 3px;font-size:12px}.start{margin:6px auto}.suggest{padding:10px}#composer{margin:0 6px 6px}i{display:none}#log{padding:10px}}

.ask+.ask{margin-top:8px;background:var(--paper);box-shadow:none;border-color:var(--line)}
.ask:hover{border-color:var(--link)}
.trend{margin:0;padding:16px;border:1px solid var(--line);border-radius:14px;container-type:inline-size}
.trend p{font-size:13px;color:var(--muted)}
.trend svg{display:block;width:100%;max-width:610px;margin:auto;cursor:crosshair}
.trend text{fill:var(--muted);font-size:14px}
.trend input{display:block;width:92%;max-width:550px;margin:6px auto 14px;accent-color:var(--link);cursor:pointer}
.trend output,.legend{display:flex;align-items:center;gap:8px 18px;flex-wrap:wrap;font-size:13px;font-variant-numeric:tabular-nums}
.trend output{padding:10px;background:var(--soft);border-radius:8px}
.trend span:before{content:'';display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--series);margin-right:5px}
.series0{--series:var(--orange)}
.series1{--series:var(--accent)}
.series2{--series:var(--link)}
:host([dark]) .series2{--series:#839bff}
@container(max-width:430px){.trend text{font-size:19px}.trend svg>text:nth-of-type(2n+7){display:none}.trend output{display:grid;grid-template-columns:1fr 1fr}.legend{gap:8px;font-size:12px}}
@container(max-width:500px){.trend{padding:8px}}
`
