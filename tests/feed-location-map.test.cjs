const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const compile = path => ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
const coordinates = {exports:{}};
vm.runInNewContext(compile('src/lib/core/utils/map-coordinates.ts'),coordinates);
const wrapper = {exports:{},require: name => {
  if(name==='next/dynamic') return () => () => React.createElement('div',{'data-map':'loaded'});
  if(name==='antd') return {Empty: ({description})=>React.createElement('span',null,description)};
  if(name.includes('map-coordinates')) return coordinates.exports;
  return require(name);
}};
vm.runInNewContext(compile('src/lib/components/admin/feed/modal/preview/LocationMap/index.tsx'),wrapper);
test('location card renders a map only for valid coordinates, including equator and prime meridian',()=>{
  for(const [Lat,Lng,valid] of [[10,106,true],[0,106,true],[10,0,true],[0,0,false],[91,106,false],[10,181,false],[NaN,106,false],[undefined,106,false]]) {
    const html=renderToStaticMarkup(React.createElement(wrapper.exports.default,{data:{Property:{Lat,Lng}}}));
    assert.equal(html.includes('data-map="loaded"'),valid);
    assert.equal(html.includes('Chưa có thông tin vị trí'),!valid);
  }
});
const passthrough = ({children})=>React.createElement('div',null,children);
const leaflet = {MapContainer:passthrough,Marker:passthrough,Popup:passthrough,Tooltip:passthrough,TileLayer:()=>null,useMap:()=>({})};
const map = {exports:{},require:name=>{
  if(name==='react-leaflet')return leaflet;
  if(name.endsWith('/archipelagos'))return {__esModule:true,default:()=>null};
  if(name==='leaflet')return {divIcon:()=>({})};
  if(name==='antd')return {Dropdown:passthrough};
  if(name.endsWith('.css'))return {};
  return require(name);
}};
vm.runInNewContext(compile('src/lib/components/admin/feed/modal/preview/LocationMap/map.tsx'),map);
test('map popup respects hidden price and house number and escapes API text',()=>{
  const data={Id:7001,Property:{AddressNumber:'PRIVATE-HOUSE',StreetName:'<script>alert(1)</script>',ShowAddressNumber:false,HiddenPrice:true,DisplayPrice:'PRIVATE-PRICE',PricePerSquareMeter:'PRIVATE-SQUARE',Area:100}};
  const html=renderToStaticMarkup(React.createElement(map.exports.default,{data,position:{lat:10,lng:106}}));
  assert.doesNotMatch(html,/PRIVATE-HOUSE|PRIVATE-PRICE|PRIVATE-SQUARE|<script>/);
  assert.match(html,/Thoả thuận/);
  assert.match(html,/&lt;script&gt;/);
});
