import { randomBytes } from "node:crypto";
import { emitKeypressEvents } from "node:readline";
import { stdin, stdout } from "node:process";
import { argon2id } from "hash-wasm";

if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
  throw new Error("Run this command in an interactive terminal so the password is not echoed.");
}

emitKeypressEvents(stdin);
stdin.setRawMode(true);
stdin.resume();
stdout.write("Operator password (minimum 16 characters): ");

let password = "";
stdin.on("keypress", async (character, key) => {
  if (key?.ctrl && key.name === "c") {
    stdin.setRawMode(false);
    process.exit(130);
  }

  if (key?.name === "return") {
    stdin.setRawMode(false);
    stdin.pause();
    stdout.write("\n");
    if (password.length < 16) {
      throw new Error("Use a password with at least 16 characters.");
    }
    const hash = await argon2id({
      password,
      salt: randomBytes(16),
      parallelism: 1,
      iterations: 3,
      memorySize: 65536,
      hashLength: 32,
      outputType: "encoded",
    });
    console.log(hash);
    password = "";
    return;
  }

  if (key?.name === "backspace") {
    password = password.slice(0, -1);
    return;
  }

  if (character && !key?.ctrl && !key?.meta) {
    password += character;
  }
});
