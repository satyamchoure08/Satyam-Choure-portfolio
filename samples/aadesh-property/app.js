(function(){
"use strict";
var PHONE="917049870836";
var T={
en:{skip:"Skip to the requirement form",brand:"Aadesh",brand2:"Property Broker, Indore",nHomes:"Homes",nReviews:"Reviews",nOffice:"Office",call:"Call",
h1:"Need a room, flat or shop in Indore?",lead:"Complete the sentence. It reaches us on WhatsApp, and we reply with what is open.",
modes:"What do you want to do?",name:"Your name",when:"When?",send:"Send on WhatsApp",fine:"Opens WhatsApp with this sentence typed in. This website stores nothing.",
fRating:"out of 5 on Google",fReviews:"Google reviews",fHours:"9 AM – 7 PM",openNow:"every day. Open now",closedNow:"every day. Closed now",
hHomes:"A look inside",pHomes:"Real photos from our Google page. Ask us what is open this week.",
flatT:"Furnished flat",flatP:"Living room with sofa and bed, a dining corner by the window, and a modular kitchen with fridge and water purifier.",wantFlat:"Ask for a flat like this",
roomT:"Room with two beds",roomP:"Two box beds side by side, wall shelves, a window and tiled floor.",wantRoom:"Ask for a room like this",
hOwner:"Own a flat, shop or plot?",pOwner:"Tell us what it is and where. We look for the tenant or the buyer.",bLet:"Give it on rent",bSell:"Sell it",
hReviews:"566 of 578 reviews are five stars",pReviews:"Read on Google on 28 December 2026.",q1:", rental shop",q2:"",q3:"Google review",gLink:"Read all reviews on Google",
hOffice:"Come to the office in Bhawarkua",addr:"99, Bholaram Ustad Market, Sector C, Sarvanand Nagar, Bhanwar Kuwa, Indore 452001",dtHours:"Hours",ddHours:"9 AM to 7 PM, all seven days",dtPhone:"Phone",dir:"Get directions",
mapAlt:"Sketch map: the office is on Bholaram Ustad Marg, south of AB Road",mAB:"AB Road",mBU:"Bholaram Ustad Marg",mIN:"Indrapuri Colony Rd",mDosa:"Tirupati Dosa House",mShiv:"Shiv temple",mUs:"Aadesh",mapNote:"Sketch, not to scale. Only the main lanes are drawn.",
fServ:"Rent, sale and purchase in Indore.",fPrev:"Website preview prepared for Aadesh Property Broker.",barNeed:"WhatsApp",prev:"Previous",next:"Next",close:"Close",
aKitchen:"Modular kitchen with yellow and grey cabinets, blue tiles and a fridge",aLiving:"Living room with a leather chair, a single bed and a mustard wall",aDining:"Dining corner with a round table by the window",aTable:"Round dining table under a hanging lamp",aRoom:"Room with two box beds seen through a yellow door"},
hi:{skip:"सीधे फ़ॉर्म पर जाएं",brand:"आदेश",brand2:"प्रॉपर्टी ब्रोकर, इंदौर",nHomes:"घर",nReviews:"रिव्यू",nOffice:"ऑफ़िस",call:"कॉल करें",
h1:"इंदौर में कमरा, फ्लैट या दुकान चाहिए?",lead:"नीचे का वाक्य पूरा करें। यह सीधे हमारे WhatsApp पर आएगा।",
modes:"आपको क्या करना है?",name:"आपका नाम",when:"कब तक?",send:"WhatsApp पर भेजें",fine:"WhatsApp खुलेगा, यही वाक्य लिखा हुआ मिलेगा। वेबसाइट कुछ सेव नहीं करती।",
fRating:"5 में से, Google पर",fReviews:"Google रिव्यू",fHours:"सुबह 9 – शाम 7",openNow:"रोज़। अभी खुला है",closedNow:"रोज़। अभी बंद है",
hHomes:"अंदर से देखें",pHomes:"ये असली फ़ोटो हमारे Google पेज से हैं। इस हफ़्ते क्या खाली है, पूछ लें।",
flatT:"फर्निश्ड फ्लैट",flatP:"सोफ़ा और बेड वाला लिविंग रूम, खिड़की के पास डाइनिंग, और फ्रिज व वॉटर प्यूरिफ़ायर के साथ मॉड्यूलर किचन।",wantFlat:"ऐसा फ्लैट पूछें",
roomT:"दो बेड वाला कमरा",roomP:"साथ लगे दो बॉक्स बेड, दीवार पर शेल्फ़, खिड़की और टाइल का फ़र्श।",wantRoom:"ऐसा कमरा पूछें",
hOwner:"आपका फ्लैट, दुकान या प्लॉट है?",pOwner:"क्या है और कहां है, बस इतना बताएं। किरायेदार या खरीदार हम ढूंढेंगे।",bLet:"किराये पर देना है",bSell:"बेचना है",
hReviews:"578 में से 566 रिव्यू पांच स्टार के हैं",pReviews:"28 दिसंबर 2026 को Google पर देखा गया।",q1:", किराये की दुकान",q2:"",q3:"Google रिव्यू",gLink:"Google पर सारे रिव्यू पढ़ें",
hOffice:"भंवरकुआं में आकर मिलें",addr:"99, भोलाराम उस्ताद मार्केट, सेक्टर C, सर्वानंद नगर, भंवरकुआं, इंदौर 452001",dtHours:"समय",ddHours:"सुबह 9 से शाम 7, सातों दिन",dtPhone:"फ़ोन",dir:"रास्ता देखें",
mapAlt:"नक्शा: ऑफ़िस भोलाराम उस्ताद मार्ग पर है, एबी रोड के दक्षिण में",mAB:"एबी रोड",mBU:"भोलाराम उस्ताद मार्ग",mIN:"इंद्रपुरी कॉलोनी रोड",mDosa:"तिरुपति डोसा हाउस",mShiv:"शिव मंदिर",mUs:"आदेश",mapNote:"सिर्फ़ मुख्य रास्ते दिखाए हैं, नाप सही नहीं है।",
fServ:"इंदौर में किराया, बिक्री और खरीद।",fPrev:"आदेश प्रॉपर्टी ब्रोकर के लिए बनाया गया वेबसाइट प्रीव्यू।",barNeed:"WhatsApp",prev:"पिछली",next:"अगली",close:"बंद करें",
aKitchen:"पीले और ग्रे कैबिनेट वाला मॉड्यूलर किचन",aLiving:"लेदर कुर्सी और बेड वाला लिविंग रूम",aDining:"खिड़की के पास गोल डाइनिंग टेबल",aTable:"लटकते लैंप के नीचे गोल टेबल",aRoom:"पीले दरवाज़े से दिखता दो बेड वाला कमरा"}};
var O={
mode:{en:{rent:"Rent",buy:"Buy",let:"Give on rent",sell:"Sell"},hi:{rent:"किराये पर लेना",buy:"खरीदना",let:"किराये पर देना",sell:"बेचना"}},
type:{en:{room:"a room",flat1:"a 1 BHK flat",flat:"a 2 BHK flat",flat3:"a 3 BHK flat",house:"a house",shop:"a shop",office:"an office",plot:"a plot"},hi:{room:"कमरा",flat1:"1 BHK फ्लैट",flat:"2 BHK फ्लैट",flat3:"3 BHK फ्लैट",house:"मकान",shop:"दुकान",office:"ऑफ़िस",plot:"प्लॉट"}},
area:{en:{bh:"near Bhawarkua",ip:"near Indrapuri Colony",sn:"near Sarvanand Nagar",nv:"near Navlakha",rj:"near Rajendra Nagar",pl:"near Palasia",vj:"near Vijay Nagar",any:"anywhere in Indore"},hi:{bh:"भंवरकुआं के पास",ip:"इंद्रपुरी कॉलोनी के पास",sn:"सर्वानंद नगर के पास",nv:"नवलखा के पास",rj:"राजेंद्र नगर के पास",pl:"पलासिया के पास",vj:"विजय नगर के पास",any:"इंदौर में कहीं भी"}},
own:{en:{bh:"in Bhawarkua",ip:"in Indrapuri Colony",sn:"in Sarvanand Nagar",nv:"in Navlakha",rj:"in Rajendra Nagar",pl:"in Palasia",vj:"in Vijay Nagar",any:"in Indore"},hi:{bh:"भंवरकुआं में",ip:"इंद्रपुरी कॉलोनी में",sn:"सर्वानंद नगर में",nv:"नवलखा में",rj:"राजेंद्र नगर में",pl:"पलासिया में",vj:"विजय नगर में",any:"इंदौर में"}},
who:{en:{me:"for myself",fr:"to share with friends",fam:"for my family",biz:"for my business"},hi:{me:"अपने लिए",fr:"दोस्तों के साथ रहने के लिए",fam:"परिवार के लिए",biz:"अपने काम के लिए"}},
rentB:{en:{a4:"up to ₹4,000 a month",a6:"up to ₹6,000 a month",a10:"up to ₹10,000 a month",a15:"up to ₹15,000 a month",a25:"up to ₹25,000 a month",any:"at any fair rent"},hi:{a4:"₹4,000 महीने तक",a6:"₹6,000 महीने तक",a10:"₹10,000 महीने तक",a15:"₹15,000 महीने तक",a25:"₹25,000 महीने तक",any:"सही किराये में"}},
buyB:{en:{b20:"up to ₹20 lakh",b40:"up to ₹40 lakh",b60:"up to ₹60 lakh",b100:"up to ₹1 crore",any:"at a fair price"},hi:{b20:"₹20 लाख तक",b40:"₹40 लाख तक",b60:"₹60 लाख तक",b100:"₹1 करोड़ तक",any:"सही दाम में"}},
when:{en:{now:"This week",m:"This month",n:"Next month",look:"Just looking"},hi:{now:"इसी हफ़्ते",m:"इसी महीने",n:"अगले महीने",look:"अभी बस देख रहे हैं"}}};
var S={
en:{rent:["I want to rent ","@type"," ","@area",", ","@who",", ","@rentB","."],buy:["I want to buy ","@type"," ","@area",", ","@buyB","."],let:["I have ","@type"," ","@own"," to give on rent."],sell:["I have ","@type"," ","@own"," to sell."]},
hi:{rent:["मुझे ","@area"," ","@who"," ","@type"," किराये पर चाहिए, ","@rentB","।"],buy:["मुझे ","@area"," ","@type"," खरीदने के लिए चाहिए, ","@buyB","।"],let:["मुझे ","@own"," ","@type"," किराये पर ","#देन"," है।"],sell:["मुझे ","@own"," ","@type"," ","#बेचन"," है।"]}};
var skip={rent:["plot"],buy:["room"],let:[],sell:["room"]};
var st={lang:"en",mode:"rent",type:"room",area:"bh",who:"me",rentB:"a6",buyB:"b40",when:"m"};
try{if(localStorage.getItem("aadesh-lang")==="hi")st.lang="hi"}catch(e){}
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var line=$("#line"),modes=$("#modes"),wh=$("#wh"),nm=$("#nm");
var meas=document.createElement("span");meas.className="meas";meas.setAttribute("aria-hidden","true");
function fit(s){meas.textContent=s.options[s.selectedIndex].text;line.appendChild(meas);var w=Math.ceil(meas.getBoundingClientRect().width);line.removeChild(meas);s.style.width=Math.min(w+1,line.clientWidth-12)+"px"}
var LAB={en:{type:"Property type",area:"Area",own:"Area",who:"Who is it for",rentB:"Budget",buyB:"Budget"},hi:{type:"प्रॉपर्टी",area:"इलाका",own:"इलाका",who:"किसके लिए",rentB:"बजट",buyB:"बजट"}};
function opts(sel,map,val,no){sel.textContent="";Object.keys(map).forEach(function(k){if(no&&no.indexOf(k)>-1)return;var o=document.createElement("option");o.value=k;o.textContent=map[k];if(k===val)o.selected=true;sel.appendChild(o)})}
function verb(p){return p.slice(1)+(st.type==="shop"?"ी":"ा")}
function key(k){return k==="own"?"area":k}
function drawLine(){
  if(skip[st.mode].indexOf(st.type)>-1)st.type="flat";
  line.textContent="";
  var last=null,vn=null,vp;
  S[st.lang][st.mode].forEach(function(p){
    if(p[0]==="#"){vp=p;vn=document.createTextNode(verb(p));line.appendChild(vn);last=null;return}
    if(p[0]!=="@"){var m=last&&/^[,.।)]+/.exec(p);if(m){last.appendChild(document.createTextNode(m[0]));p=p.slice(m[0].length)}if(p)line.appendChild(document.createTextNode(p));last=null;return}
    var k=p.slice(1),s=document.createElement("select");s.setAttribute("aria-label",LAB[st.lang][k]);s.dataset.k=k;
    opts(s,O[k][st.lang],st[key(k)],k==="type"?skip[st.mode]:null);
    last=document.createElement("span");last.className="kp";last.appendChild(s);line.appendChild(last);
    s.addEventListener("change",function(){st[key(k)]=s.value;fit(s);if(vn)vn.nodeValue=verb(vp)});
  });
  Array.prototype.forEach.call(line.querySelectorAll("select"),fit);
}
function drawModes(){
  modes.textContent="";
  Object.keys(O.mode[st.lang]).forEach(function(k){
    var l=document.createElement("label"),i=document.createElement("input"),s=document.createElement("span");
    i.type="radio";i.name="mode";i.value=k;i.checked=k===st.mode;s.textContent=O.mode[st.lang][k];
    i.addEventListener("change",function(){st.mode=k;drawLine()});l.appendChild(i);l.appendChild(s);modes.appendChild(l)});
}
function sentence(){return S[st.lang][st.mode].map(function(p){return p[0]==="@"?O[p.slice(1)][st.lang][st[key(p.slice(1))]]:p[0]==="#"?verb(p):p}).join("")}
function openNow(){var d=new Date(Date.now()+(330+new Date().getTimezoneOffset())*6e4),h=d.getHours();return h>=9&&h<19}
function draw(){
  var t=T[st.lang];document.documentElement.lang=st.lang;
  $$("[data-t]").forEach(function(e){e.textContent=t[e.dataset.t]});
  $$("[data-alt]").forEach(function(e){e.alt=t[e.dataset.alt]});
  $$("[data-aria]").forEach(function(e){e.setAttribute("aria-label",t[e.dataset.aria])});
  $$("[data-lang]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.lang===st.lang)});
  $("#open").textContent=openNow()?t.openNow:t.closedNow;
  opts(wh,O.when[st.lang],st.when);drawModes();drawLine();
}
$$("[data-lang]").forEach(function(b){b.addEventListener("click",function(){st.lang=b.dataset.lang;try{localStorage.setItem("aadesh-lang",st.lang)}catch(e){}draw()})});
wh.addEventListener("change",function(){st.when=wh.value});
$("#f").addEventListener("submit",function(e){e.preventDefault();
  var hi=st.lang==="hi",n=nm.value.trim(),m=(hi?"नमस्ते, ":"Hello Aadesh Property Broker, ")+sentence()+"\n"+T[st.lang].when+" "+O.when[st.lang][st.when]+(n?"\n"+(hi?"नाम: ":"Name: ")+n:"");
  window.open("https://wa.me/"+PHONE+"?text="+encodeURIComponent(m),"_blank","noopener")});
var calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
function toForm(){$("#need").scrollIntoView({behavior:calm?"auto":"smooth"});line.classList.remove("hit");void line.offsetWidth;line.classList.add("hit")}
$$("[data-want]").forEach(function(b){b.addEventListener("click",function(){st.mode="rent";st.type=b.dataset.want;if(st.type==="flat"&&(st.rentB==="a4"||st.rentB==="a6"))st.rentB="a15";if(st.type==="room")st.rentB="a6";drawModes();drawLine();toForm()})});
$$("[data-mode]").forEach(function(b){b.addEventListener("click",function(){st.mode=b.dataset.mode;if(st.type==="room")st.type="flat";drawModes();drawLine();toForm()})});
var P=[["img/living-1010.webp","aLiving"],["img/dining-744.webp","aDining"],["img/table-744.webp","aTable"],["img/room-903.webp","aRoom"]],at=0,dlg=$("#dlg");
function pic(i){at=(i+P.length)%P.length;$("#dimg").src=P[at][0];$("#dimg").alt=$("#dcap").textContent=T[st.lang][P[at][1]]}
$$("[data-ph]").forEach(function(b){b.addEventListener("click",function(){pic(+b.dataset.ph);dlg.showModal()})});
$("#dprev").onclick=function(){pic(at-1)};$("#dnext").onclick=function(){pic(at+1)};$("#dclose").onclick=function(){dlg.close()};
dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
dlg.addEventListener("keydown",function(e){if(e.key==="ArrowLeft")pic(at-1);if(e.key==="ArrowRight")pic(at+1)});
draw();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){Array.prototype.forEach.call(line.querySelectorAll("select"),fit)});
addEventListener("resize",function(){Array.prototype.forEach.call(line.querySelectorAll("select"),fit)});
})();
