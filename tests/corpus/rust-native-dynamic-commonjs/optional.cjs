try {
  require("js-rust-deliberately-missing-native-addon");
  module.exports.value = "unexpected";
} catch {
  module.exports.value = "native fallback";
}

let evaluated = 0;
try {
  require(`js-rust-missing-${++evaluated}`);
} catch {
  module.exports.evaluated = evaluated;
}
