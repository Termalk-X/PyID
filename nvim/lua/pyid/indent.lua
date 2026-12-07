local M = {}

function M.get_indent()
  local line = vim.v.lnum
  local current = vim.fn.getline(line)
  local previous = vim.fn.getline(line - 1)
  local indent = vim.fn.indent(line - 1)
  local sw = vim.bo.shiftwidth

  -- Kurangi indentasi untuk blok khusus
  if current:match("^%s*selain_itu")
    or current:match("^%s*atau_jika")
    or current:match("^%s*kasus")
    or current:match("^%s*tangkap_error")
    or current:match("^%s*akhirnya") then
    return math.max(0, indent - sw)
  end

  -- Tambah indentasi setelah titik dua
  if previous:match(":%s*$") then
    return indent + sw
  end

  return indent
end

return M
