#!/usr/bin/env bash
# Tạo nhánh dữ liệu riêng cho 1 nhóm: data/<slug>, chỉ chứa src/data.json.
# Không checkout, không đụng working tree: dựng commit bằng git plumbing.
#
#   scripts/create-data-branch.sh <slug> [đường-dẫn-data.json]
#
# Mặc định lấy src/data.sample.json làm dữ liệu khởi đầu. Chỉ tạo nhánh ở
# local; tự `git push origin data/<slug>` khi đã kiểm tra xong.
set -euo pipefail

slug="${1:?Cần tên nhóm dạng slug, vd. hoi-da-lat}"
source_file="${2:-src/data.sample.json}"
branch="data/${slug}"

if ! [[ "$slug" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
  echo "Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang" >&2
  exit 1
fi
if git rev-parse --verify --quiet "refs/heads/${branch}" >/dev/null; then
  echo "Nhánh ${branch} đã tồn tại" >&2
  exit 1
fi
node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" "$source_file"

blob=$(git hash-object -w "$source_file")
src_tree=$(printf '100644 blob %s\tdata.json\n' "$blob" | git mktree)
root_tree=$(printf '040000 tree %s\tsrc\n' "$src_tree" | git mktree)
commit=$(git commit-tree "$root_tree" -m "data: khởi tạo dữ liệu nhóm ${slug}")
git update-ref "refs/heads/${branch}" "$commit"
echo "Đã tạo ${branch} (${commit:0:7}). Đẩy lên: git push origin ${branch}"
