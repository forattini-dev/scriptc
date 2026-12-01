// @dynamic
async function main(): Promise<void> {
  console.log("before import");
  const module = await import("js-rust-dynamic-self/dep");
  console.log("answer", module.answer);
}

main();
console.log("after call");
