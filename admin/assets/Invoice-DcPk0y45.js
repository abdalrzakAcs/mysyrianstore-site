import{c as V,s as d,ei as K,ej as Q,ek as U,K as q,f as r,G as I,H as R,r as J,j as t}from"./index-Dqh2NgI9.js";import{m as O,s as X,b as D,a as H,c as M,l as L}from"./orders-XDy_Czbs.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ne=V("Printer",[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",key:"143wyd"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",key:"1itne7"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1",key:"1ue0tg"}]]);function ae(n){return!!n.partner_member_id&&n.status!=="cancelled"&&n.order_type!=="partner"}function ie(n){const e=Array.isArray(n.items)?n.items:[];let s=0,a=0;for(const l of e){const c=d(l.qty),i=d(l.price);s+=c*i,a+=c*(l.list_price==null?i:d(l.list_price))}return{purchase:s,normal:a,diff:a-s}}function C(n,e){if(n.list_price==null)return null;const s=d(n.list_price);if(!(s>d(n.price)))return null;const a=d(n.qty)*s,l=e.qty>0?e.qty:1;return{unitPrice:e.total/l,listUnitPrice:a/l,listTotal:a}}const Y="٠١٢٣٤٥٦٧٨٩",Z="۰۱۲۳۴۵۶۷۸۹";function re(n){if(!n)return null;let e="";for(const s of String(n)){const a=Y.indexOf(s),l=Z.indexOf(s);e+=a>=0?String(a):l>=0?String(l):s}return e=e.replace(/\D/g,""),e.startsWith("00963")?e=e.slice(5):e.startsWith("963")&&e.length>=12&&(e=e.slice(3)),e.startsWith("0")&&e.length===10&&(e=e.slice(1)),/^9\d{8}$/.test(e)?e:null}function de(n){return`⁦${n}⁩`}async function le(n){try{const[e,s]=await Promise.all([q.rpc("mystore_order_returned_qty",{p_order_id:n}),q.from("returns").select("total_refund").or(`order_uuid.eq.${n},original_order_id.eq.${n}`)]);if(e.error)return null;const a=e.data||{};if(!Object.values(a).some(i=>d(i)>0))return null;let l=s.data;if(s.error){const i=await q.from("returns").select("total_refund").eq("original_order_id",n);l=i.error?[]:i.data}const c=(l||[]).reduce((i,m)=>i+d(m.total_refund),0);return{returned:a,refundTotal:c}}catch{return null}}J.forwardRef(function({order:e,store:s,returns:a},l){const c=O(Array.isArray(e.items)?e.items:[]),i=D(c,a?.returned),m=i.some(h=>h>0),x=m?d(a?.refundTotal):0,y=c.reduce((h,w)=>h+d(w.qty)*d(w.price),0),v=d(e.discount),g=d(e.delivery),_=y-v+g,N=d(e.paid),z=_-N,k=W(e),j=B(e);return t.jsxs("div",{ref:l,dir:"rtl",className:"invoice bg-white text-black mx-auto relative",style:{width:"210mm",minHeight:"297mm",padding:"15mm",fontFamily:'"Tajawal", sans-serif'},children:[k&&t.jsx("div",{"aria-hidden":!0,className:"pointer-events-none absolute inset-0 grid place-items-center",style:{zIndex:0},children:t.jsx("div",{className:"border-[6px] border-red-600 text-red-600 font-black rounded-md px-10 py-3",style:{fontSize:"72px",transform:"rotate(-18deg)",opacity:.22,letterSpacing:"0.1em"},children:"ملغاة"})}),k&&t.jsxs("div",{className:"mb-4 border-2 border-red-600 text-red-700 rounded p-2 text-center font-black text-base",children:["فاتورة ملغاة — لا تُعتمد للبيع",e.cancel_reason?t.jsxs("span",{className:"block text-xs font-bold mt-1",children:["سبب الإلغاء: ",e.cancel_reason]}):null]}),t.jsxs("div",{className:"flex items-start justify-between mb-6 pb-4 border-b-2 border-gray-900",children:[t.jsxs("div",{className:"flex items-center gap-4",children:[s.logo_url&&t.jsx("img",{src:s.logo_url,alt:"",className:"w-20 h-20 object-contain",crossOrigin:"anonymous"}),t.jsxs("div",{children:[t.jsx("h1",{className:"text-3xl font-black text-gray-900",children:s.store_name||"My Store"}),s.address&&t.jsx("div",{className:"text-sm mt-1",children:s.address}),s.phone&&t.jsxs("div",{className:"text-sm",dir:"ltr",children:["📞 ",s.phone]}),s.email&&t.jsxs("div",{className:"text-sm",dir:"ltr",children:["✉ ",s.email]}),s.tax_number&&t.jsxs("div",{className:"text-xs text-gray-600 mt-1",children:["الرقم الضريبي: ",s.tax_number]})]})]}),t.jsxs("div",{className:"text-end",children:[t.jsx("div",{className:"inline-block px-4 py-1 rounded font-black text-lg text-white "+(k?"bg-red-600":"bg-gray-900"),children:k?"فاتورة ملغاة":"فاتورة"}),t.jsxs("div",{className:"text-xs mt-2",children:[t.jsxs("div",{children:[t.jsx("strong",{children:"رقم:"})," ",e.id]}),t.jsxs("div",{children:[t.jsx("strong",{children:"التاريخ:"})," ",I(R(e.created_at))]})]})]})]}),s.receipt_header&&t.jsx("div",{className:"mb-4 p-3 bg-gray-50 rounded text-sm font-bold text-center",children:s.receipt_header}),(e.customer_name||e.customer_phone||e.delivery_address)&&t.jsxs("div",{className:"mb-6 bg-gray-50 rounded-lg p-4",children:[t.jsx("div",{className:"text-xs font-extrabold text-gray-500 mb-2",children:"العميل"}),t.jsxs("div",{className:"grid grid-cols-3 gap-4 text-sm",children:[e.customer_name&&t.jsxs("div",{children:[t.jsx("div",{className:"font-extrabold text-gray-500 text-xs",children:"الاسم"}),t.jsx("div",{className:"font-bold",children:e.customer_name})]}),e.customer_phone&&t.jsxs("div",{children:[t.jsx("div",{className:"font-extrabold text-gray-500 text-xs",children:"الهاتف"}),t.jsx("div",{className:"font-bold",dir:"ltr",children:e.customer_phone})]}),e.delivery_address&&t.jsxs("div",{children:[t.jsx("div",{className:"font-extrabold text-gray-500 text-xs",children:"العنوان"}),t.jsx("div",{className:"font-bold",children:e.delivery_address})]})]})]}),t.jsxs("table",{className:"w-full border-collapse text-sm mb-6",children:[t.jsx("thead",{children:t.jsxs("tr",{className:"bg-gray-900 text-white",children:[t.jsx("th",{className:"p-2 border border-gray-900 text-center font-extrabold",children:"#"}),t.jsx("th",{className:"p-2 border border-gray-900 font-extrabold",children:"الصنف"}),t.jsx("th",{className:"p-2 border border-gray-900 text-center font-extrabold w-24",children:"الكمية"}),t.jsx("th",{className:"p-2 border border-gray-900 text-center font-extrabold w-32",children:"السعر"}),t.jsx("th",{className:"p-2 border border-gray-900 text-center font-extrabold w-32",children:"الإجمالي"}),m&&t.jsx("th",{className:"p-2 border border-gray-900 text-center font-extrabold w-24",children:"الصافي"})]})}),t.jsx("tbody",{children:c.length===0?t.jsx("tr",{children:t.jsx("td",{colSpan:m?6:5,className:"p-4 text-center border border-gray-300",children:"لا توجد أصناف"})}):c.map((h,w)=>{const p=H(h),f=C(h,p),b=i[w]||0;return t.jsxs("tr",{className:"odd:bg-gray-50",children:[t.jsx("td",{className:"p-2 border border-gray-300 text-center",children:w+1}),t.jsxs("td",{className:"p-2 border border-gray-300 font-bold break-words",children:[L(h)||h.product_id||"—",p.unit&&p.pieces!==p.qty&&t.jsxs("span",{className:"text-xs text-gray-500 font-normal ms-1",children:["(= ",p.pieces," قطعة)"]}),b>0&&t.jsxs("span",{className:"text-xs text-red-700 font-bold ms-1",children:["(مرتجع ",b,")"]})]}),t.jsxs("td",{className:"p-2 border border-gray-300 text-center font-bold",children:[p.qty,p.unit?` ${p.unit}`:""]}),t.jsx("td",{className:"p-2 border border-gray-300 text-center",children:r(f?f.unitPrice:p.unitPrice)}),t.jsx("td",{className:"p-2 border border-gray-300 text-center font-bold",children:r(p.total)}),m&&t.jsx("td",{className:"p-2 border border-gray-300 text-center font-bold",children:b>0?M(h,b):p.unit?`${p.qty} ${p.unit}`:p.qty})]},w)})})]}),e.note?t.jsxs("div",{className:"mt-3 border border-gray-900 rounded p-2 text-sm",children:[t.jsx("span",{className:"font-extrabold",children:"ملاحظة: "}),t.jsx("span",{className:"font-bold",children:e.note})]}):null,t.jsx("div",{className:"flex justify-end",children:t.jsxs("div",{className:"w-80",children:[t.jsx($,{label:"المجموع قبل الخصم",value:r(y)}),v>0&&t.jsx($,{label:"الخصم",value:`-${r(v)}`}),g>0&&t.jsx($,{label:"التوصيل",value:`+${r(g)}`}),t.jsx($,{label:"الإجمالي",value:r(_),big:!0}),m&&x>0&&t.jsxs(t.Fragment,{children:[t.jsx($,{label:"المرتجع",value:`-${r(x)}`}),t.jsx($,{label:"الصافي بعد المرتجع",value:r(_-x)})]}),(N>0||j)&&t.jsx($,{label:"المدفوع",value:r(N)}),z>0&&t.jsx($,{label:j?"المتبقي (على الحساب)":"المتبقي",value:r(z),warning:!0})]})}),t.jsxs("div",{className:"mt-8 pt-4 border-t-2 border-gray-900 text-center text-sm",children:[s.receipt_footer?t.jsx("div",{className:"font-bold",children:s.receipt_footer}):t.jsx("div",{className:"font-bold",children:"شكراً لتعاملكم معنا 🙏"}),t.jsx("div",{className:"text-xs text-gray-500 mt-2",children:"My Store — نظام إدارة متكامل"})]})]})});function W(n){return n.status==="cancelled"}function B(n){return n.payment_method==="account"||n.is_debt===!0}function $({label:n,value:e,big:s,warning:a}){return t.jsxs("div",{className:"flex items-center justify-between py-2 px-3 border-b border-gray-300 "+(s?"bg-gray-900 text-white font-black text-lg":"")+(a?" bg-red-100 text-red-900 font-black":""),children:[t.jsx("span",{children:n}),t.jsx("span",{className:"tabular-nums",children:e})]})}function oe(n,e,s){const a=window.open("","_blank","width=900,height=700");if(!a){alert("يرجى السماح بالنوافذ المنبثقة للطباعة");return}const l=Array.isArray(n.items)?n.items:[],c=K(l.filter(x=>x.unit_label).map(x=>x.product_id)),i=c.length?Q(c):{},m=!!s&&typeof s.then=="function";if(m||!i){a.document.open(),a.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>فاتورة</title></head><body style="font-family:sans-serif;padding:24px">جارٍ تحضير الفاتورة…</body></html>'),a.document.close();const x=m?s.catch(()=>null):Promise.resolve(s??null),y=i?Promise.resolve(i):U(c,2500);Promise.all([x,y]).then(([v,g])=>T(a,n,e,v,g));return}T(a,n,e,s??null,i)}function T(n,e,s,a,l){if(n.closed)return;const c=O(Array.isArray(e.items)?e.items:[]),i=X(c,l),m=D(i,a?.returned),x=m.some(f=>f>0),y=x?d(a?.refundTotal):0,v=c.reduce((f,b)=>f+d(b.qty)*d(b.price),0),g=d(e.discount),_=d(e.delivery),N=v-g+_,z=d(e.paid),k=N-z,j=W(e),h=B(e),w=i.map((f,b)=>{const u=H(f),S=C(f,u),E=u.unit&&!u.portion&&u.pieces!==u.qty?` <span style="font-size:11px;color:#666;font-weight:400">(= ${u.pieces} قطعة)</span>`:"",A=o(u.text),P=m[b]||0,G=P>0?` <span style="font-size:11px;color:#b91c1c;font-weight:700">(مرتجع ${P})</span>`:"",F=x?`<td style="text-align:center;font-weight:700">${P>0?o(M(f,P)):A}</td>`:"";return`
      <tr>
        <td style="text-align:center">${b+1}</td>
        <td style="font-weight:700;word-break:break-word">${o(L(f)||String(f.product_id||"—"))}${E}${G}</td>
        <td style="text-align:center;font-weight:700">${A}</td>
        <td style="text-align:center">${r(S?S.unitPrice:u.unitPrice)}</td>
        <td style="text-align:center;font-weight:700">${r(u.total)}</td>
        ${F}
      </tr>
    `}).join(""),p=`
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>${j?"فاتورة ملغاة":"فاتورة"} ${o(String(e.id))}</title>
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;900&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Tajawal', sans-serif; color: #111; background: #fff; padding: 15mm; }
    .hdr { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 16px; border-bottom: 2px solid #111; margin-bottom: 20px; }
    .store-info h1 { font-size: 28px; font-weight: 900; }
    .store-info div { font-size: 13px; margin-top: 2px; }
    .badge { background: #111; color: #fff; padding: 4px 14px; border-radius: 4px; font-weight: 900; font-size: 18px; display: inline-block; }
    .meta { font-size: 12px; margin-top: 8px; text-align: end; }
    .meta div { margin-top: 2px; }
    .customer { background: #f5f5f5; border-radius: 8px; padding: 14px; margin-bottom: 20px; }
    .customer-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; font-size: 13px; }
    .customer-grid .lbl { font-size: 11px; color: #666; font-weight: 800; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    thead th { background: #111; color: #fff; padding: 8px; border: 1px solid #111; text-align: right; font-weight: 900; }
    thead th.c { text-align: center; }
    tbody td { padding: 8px; border: 1px solid #d4d4d4; }
    tbody tr:nth-child(odd) { background: #fafafa; }
    .note { border:1px solid #111; border-radius:4px; padding:6px 8px; margin:8px 0; font-size:12px; }
    .totals { margin-inline-start: auto; width: 320px; }
    .row { display: flex; justify-content: space-between; padding: 8px 12px; border-bottom: 1px solid #d4d4d4; font-size: 14px; }
    .row.big { background: #111; color: #fff; font-weight: 900; font-size: 17px; padding: 10px 12px; }
    .row.warn { background: #fee2e2; color: #991b1b; font-weight: 900; }
    .footer { margin-top: 32px; padding-top: 14px; border-top: 2px solid #111; text-align: center; }
    .footer .msg { font-weight: 700; font-size: 14px; }
    .footer .sig { font-size: 11px; color: #888; margin-top: 8px; }
    .custom-header { background: #f5f5f5; padding: 10px; border-radius: 6px; text-align: center; font-weight: 700; margin-bottom: 16px; font-size: 13px; }
    .badge.cancelled { background: #dc2626; }
    .cancel-banner { border: 2px solid #dc2626; color: #b91c1c; border-radius: 6px; padding: 8px 12px; text-align: center; font-weight: 900; font-size: 16px; margin-bottom: 16px; }
    .cancel-banner small { display: block; font-size: 12px; font-weight: 700; margin-top: 4px; }
    .stamp { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 0; }
    .stamp span { border: 6px solid #dc2626; color: #dc2626; font-weight: 900; font-size: 84px; padding: 8px 48px; border-radius: 8px; transform: rotate(-18deg); opacity: 0.22; letter-spacing: 0.1em; }
    @media print {
      body { padding: 10mm; }
      .no-print { display: none !important; }
      .stamp, .cancel-banner, .badge.cancelled { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  ${j?'<div class="stamp" aria-hidden="true"><span>ملغاة</span></div>':""}
  ${j?`<div class="cancel-banner">فاتورة ملغاة — لا تُعتمد للبيع${e.cancel_reason?`<small>سبب الإلغاء: ${o(e.cancel_reason)}</small>`:""}</div>`:""}
  <div class="hdr">
    <div style="display:flex;gap:16px;align-items:flex-start;">
      ${s.logo_url?`<img src="${ee(s.logo_url)}" style="width:70px;height:70px;object-fit:contain">`:""}
      <div class="store-info">
        <h1>${o(s.store_name||"My Store")}</h1>
        ${s.address?`<div>${o(s.address)}</div>`:""}
        ${s.phone?`<div dir="ltr">📞 ${o(s.phone)}</div>`:""}
        ${s.email?`<div dir="ltr">✉ ${o(s.email)}</div>`:""}
        ${s.tax_number?`<div style="font-size:11px;color:#666">الرقم الضريبي: ${o(s.tax_number)}</div>`:""}
      </div>
    </div>
    <div>
      <div class="badge${j?" cancelled":""}">${j?"فاتورة ملغاة":"فاتورة"}</div>
      <div class="meta">
        <div><strong>رقم:</strong> ${o(String(e.id))}</div>
        <div><strong>التاريخ:</strong> ${o(I(R(e.created_at)))}</div>
      </div>
    </div>
  </div>

  ${s.receipt_header?`<div class="custom-header">${o(s.receipt_header)}</div>`:""}

  ${e.customer_name||e.customer_phone||e.delivery_address?`
    <div class="customer">
      <div style="font-size:11px;font-weight:800;color:#666;margin-bottom:8px">العميل</div>
      <div class="customer-grid">
        ${e.customer_name?`<div><div class="lbl">الاسم</div><div style="font-weight:700">${o(e.customer_name)}</div></div>`:""}
        ${e.customer_phone?`<div><div class="lbl">الهاتف</div><div dir="ltr" style="font-weight:700">${o(e.customer_phone)}</div></div>`:""}
        ${e.delivery_address?`<div><div class="lbl">العنوان</div><div style="font-weight:700">${o(e.delivery_address)}</div></div>`:""}
      </div>
    </div>
    `:""}

  <table>
    <thead>
      <tr>
        <th class="c" style="width:40px">#</th>
        <th>الصنف</th>
        <th class="c" style="width:80px">الكمية</th>
        <th class="c" style="width:100px">السعر</th>
        <th class="c" style="width:100px">الإجمالي</th>
        ${x?'<th class="c" style="width:80px">الصافي</th>':""}
      </tr>
    </thead>
    <tbody>
      ${w||`<tr><td colspan="${x?6:5}" style="text-align:center;padding:14px">لا توجد أصناف</td></tr>`}
    </tbody>
  </table>

  ${e.note?`<div class="note"><b>ملاحظة:</b> ${o(String(e.note))}</div>`:""}

  <div class="totals">
    <div class="row"><span>المجموع قبل الخصم</span><span>${r(v)}</span></div>
    ${g>0?`<div class="row"><span>الخصم</span><span>-${r(g)}</span></div>`:""}
    ${_>0?`<div class="row"><span>التوصيل</span><span>+${r(_)}</span></div>`:""}
    <div class="row big"><span>الإجمالي</span><span>${r(N)}</span></div>
    ${x&&y>0?`<div class="row"><span>المرتجع</span><span>-${r(y)}</span></div><div class="row"><span>الصافي بعد المرتجع</span><span>${r(N-y)}</span></div>`:""}
    ${z>0||h?`<div class="row"><span>المدفوع</span><span>${r(z)}</span></div>`:""}
    ${k>0?`<div class="row warn"><span>${h?"المتبقي (على الحساب)":"المتبقي"}</span><span>${r(k)}</span></div>`:""}
  </div>

  <div class="footer">
    <div class="msg">${o(s.receipt_footer||"شكراً لتعاملكم معنا 🙏")}</div>
    <div class="sig">My Store — نظام إدارة متكامل</div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 300);
    };
  <\/script>
</body>
</html>`;n.document.open(),n.document.write(p),n.document.close()}function o(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;")}function ee(n){return o(n)}export{ne as P,re as a,ie as b,C as c,le as f,ae as i,de as l,oe as p};
