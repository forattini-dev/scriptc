'use strict';
// pino's tools.js: `const { isMainThread } = require('worker_threads')`; a
// native binary always runs on its main thread.
const { isMainThread } = require('worker_threads');
const workerThreads = require('worker_threads');
console.log(isMainThread, typeof isMainThread, workerThreads.isMainThread, workerThreads.threadId);
if (!false && isMainThread) console.log('main thread path');
