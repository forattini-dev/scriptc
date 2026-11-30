'use strict'
// node:crypto members ssh2 evaluates while loading (protocol/constants.js):
// typeof probes, the Ed25519 one-shot sign/verify round trip, RSA-SHA256
// one-shot sign/verify, the algorithm name lists and randomFillSync.
const crypto = require('crypto')
const pkcs1 = "-----BEGIN RSA PRIVATE KEY-----\nMIIEoQIBAAKCAQEArs14n3URZ3Y3OBPCN1bL6EjFKRTQwuYFhjEWetLWxAZD7tkH\ns4DGcCv6/93+5kfrgB4zm1wpmj5ikDA6zMvWBkQrAx9+HK6W9B2OpyY6aj/aAGT1\nmQON5nEbbTi7wBFrl+i3cqc7efhOFbqNNnyYtVA+uMGz62MKptoHOQLHAhhRx80O\nY43D/TyHhJ/P1KIUJ3DvGCb8zop/BA4mFCcEvw/DBZeixm1CH4grIVwX21dcsZSB\noiLiEt9JUBkiWdgMavqnObu/XtJ1LxAuFpX7G4wMn37DBFRuPGsJVQojEudq7648\n4n1mmzg22KyQRvdsl8uZLUHCCKJAVW6aXUXNrwIDAQABAoH/OTkWwJMuZA3em5wn\nME3ofwLWmucizb1f+JpwnAMLqQcr2ElyVOz+xGibIAiSiHi315B73co05wTJ1SUs\n7te/H5K0XHbTjUt0tQs2b5p4Ad/Sd4bHT+XZ+DiFV9HQkdd5elo3jiU9OjOSF6Pb\nE1jVqxsjLs71v8Fnu0O9ifJ+B6eiXn1iEzsh6TSMFoJwFqHe45bpKbtr3C0FyTd+\n+hvgTQsQdn96V46KG1btI3GeFnWqs1adpJXsGDeiB82S1ht2QRYBScx70q2fKvba\noIfuOHme4PbeD0WJdCorFyNneE0X++K6G8GZ4Q2Z0Ar8rAiT4Yfv8Q6ju3O2Q5qF\nN8gBAoGBANTsgrL4aoAeTwRC0Y27eysg/fFbhc824Qvg6krnxKyRZBw0nYO8856R\nmCB++Y/VeFhF2Fjs98dUOO6jduLnkdn9yalfSvqRyaDGdBfqSp3f+vxes1ZVn9um\nZUeAG90e36lJrmCMTNICVV13NnLZgVzZJX3+Ai5GiXxg88yYneUBAoGBANIqodaQ\nTXi1XYKVv7AtuYM5H2loaXOINAPxYmYOJl6Gpwi8HJMVXVD8uVP6NqXqN67ryzYZ\n9Gekcdc8NvpKH0nCijOx6beAnn5NySuJql5dMi6J9cYXCPPovZkxMz6U97rRM3tZ\nVTr2s4/0upnnEMqRKq9F1yIvVvYlD81YTEKvAoGAe3Vnkz5XAlKQnnff6b57fFZ0\n6C2ZOL0pYCnZr/UTJLxov7ICYxB8ccUZ4D2/lpbAYO6es3EzenBrUnOVy5taBnwR\nIhQO9ZryvjZTukovWbs1XH/MnJKpTkL9FqhBf8UXCqGeanzvThXsSXWGLLHRQHTo\nOFXADfT4YxYURt13MAECgYEAlrVjoI2SQIEuMTpZX2kqouMPl3L8S5DcXAd43F5B\nPX+pwCXFB+RGKpFQBNxk2819aL5F1uH91WSjDglsE0eb8DTFDhUC2EgvX7tACyyJ\nM2n5Vk4wJIDYNrArZfNWIAaLLzhdhpKk/8dxNEX2me6Mp/Y5eb7HawgvgAtLraEn\n7pkCgYBXm+qupxpiPqr+gOpJHdv2nm3zL50AJOfhO5Qf+3Xxk5aD7OjBXa1C1+3L\nu3PWUUFQtV2LLN6k8SjBdLhv13i7/4YxTGqMtNWSzQXApg35kMf13O1vOXhd/rR9\noP4ufKjQ5o6pxdPhb00/VpmB3nrUzwWhYDsf6k/htD8UplHaBw==\n-----END RSA PRIVATE KEY-----"

const supported = typeof crypto.sign === 'function' && typeof crypto.verify === 'function'
const ed25519 =
  '-----BEGIN PRIVATE KEY-----\r\nMC4CAQAwBQYDK2VwBCIEIHKj+sVa9WcD'
  + '/q2DJUJaf43Kptc8xYuUQA4bOFj9vC8T\r\n-----END PRIVATE KEY-----'
const data = Buffer.from('a')
let sig
let verified
try {
  sig = crypto.sign(null, data, ed25519)
  verified = crypto.verify(null, data, ed25519, sig)
} catch {}
console.log('eddsa', supported, Buffer.isBuffer(sig), sig && sig.length, verified, sig.toString('hex'))
console.log('tampered', crypto.verify(null, Buffer.from('b'), ed25519, sig))

const rsaSig = crypto.sign('sha256', Buffer.from('payload'), pkcs1)
console.log('rsa', rsaSig.length, crypto.verify('sha256', Buffer.from('payload'), pkcs1, rsaSig), crypto.verify('sha256', Buffer.from('other'), pkcs1, rsaSig))

const ciphers = crypto.getCiphers()
console.log('ciphers', ciphers.length, ciphers.includes('aes-128-gcm'), ciphers.includes('aes256-ctr'), ciphers[0])
console.log('hashes', crypto.getHashes().length, crypto.getHashes().includes('sha512'))
console.log('curves', crypto.getCurves().length, crypto.getCurves().includes('prime256v1'))
console.log('kinds', typeof crypto.diffieHellman, typeof crypto.generateKeyPairSync, typeof crypto.generateKeyPair, typeof crypto.createPublicKey, typeof crypto.createCipheriv, typeof crypto.createECDH)

const filled = Buffer.alloc(16)
const same = crypto.randomFillSync(filled)
const partial = crypto.randomFillSync(Buffer.alloc(8), 4)
console.log('fill', same === filled, filled.length, partial.subarray(0, 4).toString('hex'))
