#!/usr/bin/env bash
# 生成 Pagefind 搜索索引（在 hugo 构建产物 public/ 上跑）。
#
#   ./scripts/pagefind.sh          # 只索引已构建的 public/
#   ./scripts/pagefind.sh --dev    # 索引后把 pagefind/ 拷进 static/，让 hugo server 也能搜
#
# 首次运行会按平台下载 pagefind 二进制到 .cache/pagefind/（已 gitignore）。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="$ROOT/.cache/pagefind/pagefind"
VERSION="${PAGEFIND_VERSION:-1.4.0}"

cd "$ROOT"

if [ ! -d public ]; then
  echo "public/ 不存在，先构建：hugo --minify" >&2
  exit 1
fi

if [ ! -x "$BIN" ]; then
  case "$(uname -sm)" in
    "Darwin arm64")   ASSET="pagefind-v${VERSION}-aarch64-apple-darwin.tar.gz" ;;
    "Darwin x86_64")  ASSET="pagefind-v${VERSION}-x86_64-apple-darwin.tar.gz" ;;
    "Linux x86_64")   ASSET="pagefind-v${VERSION}-x86_64-unknown-linux-musl.tar.gz" ;;
    *)
      echo "不支持的平台：$(uname -sm)" >&2
      exit 1
      ;;
  esac
  echo "==> 下载 pagefind v${VERSION}"
  mkdir -p "$ROOT/.cache/pagefind"
  curl -fsSL "https://github.com/Pagefind/pagefind/releases/download/v${VERSION}/${ASSET}" \
    | tar -xz -C "$ROOT/.cache/pagefind"
  chmod +x "$BIN"
  # 完整性兜底：二进制跑不起来或版本不符就报错，而不是静默产出坏索引
  if ! "$BIN" --version 2>/dev/null | grep -q "$VERSION"; then
    echo "pagefind 二进制异常（期望 v$VERSION），请删除 .cache/pagefind 后重试" >&2
    exit 1
  fi
fi

echo "==> 建立索引"
"$BIN" --site public

if [ "${1:-}" = "--dev" ]; then
  echo "==> 同步到 static/pagefind（供 hugo server 使用）"
  rm -rf static/pagefind
  cp -R public/pagefind static/pagefind
fi

echo "==> 完成"
