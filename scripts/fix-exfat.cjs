/**
 * Em volumes exFAT no Windows, fs.readlink() falha com EISDIR em vez de EINVAL
 * para arquivos que não são links simbólicos, o que quebra o webpack/Next.
 * Este preload converte EISDIR -> EINVAL (comportamento esperado do Node).
 * É inofensivo em qualquer outro ambiente.
 */
const fs = require("fs");
const path = require("path");

const corrigir = (err) => {
  if (err && err.code === "EISDIR" && err.syscall === "readlink") {
    err.code = "EINVAL";
    err.errno = -22;
  }
  return err;
};

const readlinkSync = fs.readlinkSync;
fs.readlinkSync = function (...args) {
  try {
    return readlinkSync.apply(this, args);
  } catch (e) {
    throw corrigir(e);
  }
};

const readlink = fs.readlink;
fs.readlink = function (...args) {
  const cb = args[args.length - 1];
  if (typeof cb === "function") {
    args[args.length - 1] = (err, ...rest) => cb(corrigir(err), ...rest);
  }
  return readlink.apply(this, args);
};

const promisesReadlink = fs.promises.readlink;
fs.promises.readlink = function (...args) {
  return promisesReadlink.apply(this, args).catch((e) => {
    throw corrigir(e);
  });
};

// Propaga para processos filhos (workers do Next).
const self = path.resolve(__filename).replace(/\\/g, "/");
const opts = process.env.NODE_OPTIONS || "";
if (!opts.includes(self)) {
  process.env.NODE_OPTIONS = `${opts} --require "${self}"`.trim();
}
