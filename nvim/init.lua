-- Auto Pair
local auto_pairs = {
    ["("] = ")",
    ["{"] = "}",
    ["["] = "]",
    ['"'] = '"',
    ["'"] = "'",
}

-- Membuat pasangan otomatis
for open, close in pairs(auto_pairs) do
    vim.keymap.set("i", open, function()
        return open .. close .. "<Left>"
    end, { expr = true, replace_keycodes = true })
end

-- Menghapus pasangan sekaligus
vim.keymap.set("i", "<BS>", function()
    local col = vim.api.nvim_win_get_cursor(0)[2]
    local line = vim.api.nvim_get_current_line()

    local before = line:sub(col, col)
    local after = line:sub(col + 1, col + 1)

    if auto_pairs[before] == after then
        return "<BS><Del>"
    end

    return "<BS>"
end, { expr = true, replace_keycodes = true })

-- PyID Syntax
vim.filetype.add({
    extension = {
        pyid = "pyid",
    },
})

-- Line Numbers
vim.opt.number = true
vim.opt.relativenumber = false

-- Editor Settings
vim.opt.autoindent = true
vim.opt.smartindent = true

vim.opt.expandtab = true
vim.opt.tabstop = 2
vim.opt.shiftwidth = 2
vim.opt.softtabstop = 2

vim.opt.cursorline = true
vim.opt.signcolumn = "yes"

vim.opt.hlsearch = true
vim.opt.incsearch = true

vim.opt.undofile = true
vim.opt.termguicolors = true

-- Bootstrap lazy.nvim
local lazypath = vim.fn.stdpath("data") .. "/lazy/lazy.nvim"

if not vim.loop.fs_stat(lazypath) then
    vim.fn.system({
        "git",
        "clone",
        "--filter=blob:none",
        "--branch=stable",
        "https://github.com/folke/lazy.nvim.git",
        lazypath,
    })
end

vim.opt.rtp:prepend(lazypath)


-- Autocomplete Plugins
require("lazy").setup({
    {
        "hrsh7th/nvim-cmp",
        dependencies = {
            "hrsh7th/cmp-nvim-lsp",
            "L3MON4D3/LuaSnip",
            "saadparwaiz1/cmp_luasnip",
        },
        config = function()
            local cmp = require("cmp")
	    require("pyid_completion")

            cmp.setup({
                snippet = {
                    expand = function(args)
                        require("luasnip").lsp_expand(args.body)
                    end,
                },

                mapping = cmp.mapping.preset.insert({
                    ["<C-Space>"] = cmp.mapping.complete(),
                    ["<CR>"] = cmp.mapping.confirm({ select = true }),
                    ["<Tab>"] = cmp.mapping.select_next_item(),
                    ["<S-Tab>"] = cmp.mapping.select_prev_item(),
                }),

                sources = {
		    { name = "pyid" },
                    { name = "nvim_lsp" },
                    { name = "luasnip" },
                },
            })
        end,
    },
})

-- PyID Diagnostic
require("pyid_diagnostic").setup()
