'use strict'
// entities' encodeXML advances a global RegExp past surrogate pairs with
// `lastIdx = xmlReplacer.lastIndex += Number(isHighSurrogate)`.
const xmlReplacer = /["&'<>$\x80-￿]/g
function encodeXML (str) {
  let ret = ''
  let lastIdx = 0
  let match
  while ((match = xmlReplacer.exec(str)) !== null) {
    const i = match.index
    const char = str.charCodeAt(i)
    ret += `${str.substring(lastIdx, i)}&#x${str.codePointAt(i).toString(16)};`
    lastIdx = xmlReplacer.lastIndex += Number((char & 0xfc00) === 0xd800)
  }
  return ret + str.substr(lastIdx)
}
console.log(encodeXML('a<b>&é😀z'))
const counter = /x/g
counter.lastIndex = 2
counter.lastIndex -= 1
counter.lastIndex *= 4
console.log(counter.lastIndex)
