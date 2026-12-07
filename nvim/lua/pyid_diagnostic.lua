local M = {}

local namespace = vim.api.nvim_create_namespace("PyID Diagnostic")
local group = vim.api.nvim_create_augroup("PyIDDiagnostic", {
    clear = true
})

local pending = {}

-- Jalankan pemeriksaan PyID
function M.check(bufnr)
    bufnr = bufnr or vim.api.nvim_get_current_buf()

    if not vim.api.nvim_buf_is_valid(bufnr) then
        return
    end

    local file = vim.api.nvim_buf_get_name(bufnr)

    -- Hapus diagnostic lama
    vim.diagnostic.reset(namespace, bufnr)

    if not file:match("%.pyid$") then
        return
    end

    -- Jalankan CLI PyID
    local output = vim.fn.system({
        "pyindo",
        "--diagnostic",
        "--json",
        file
    })

    local exit_code = vim.v.shell_error

    if exit_code ~= 0 then
        vim.api.nvim_echo({
            {
                "PyID Diagnostic Error: " .. output,
                "ErrorMsg"
            }
        }, false, {})
        return
    end

    -- Decode JSON
    local success, errors = pcall(vim.json.decode, output)

    if not success or type(errors) ~= "table" then
        vim.api.nvim_echo({
            {
                "PyID: Format diagnostic tidak valid",
                "ErrorMsg"
            }
        }, false, {})
        return
    end

    local diagnostics = {}
    local line_count = vim.api.nvim_buf_line_count(bufnr)

    -- Konversi error PyID ke Neovim Diagnostic
    for _, error in ipairs(errors) do
        local line = tonumber(error.line) or 1

        table.insert(diagnostics, {
            lnum = math.max(
                math.min(line - 1, line_count - 1),
                0
            ),
            col = 0,
            severity = vim.diagnostic.severity.ERROR,
            message = tostring(error.message or "Unknown error"),
            source = error.source or "PyID"
        })
    end

    vim.diagnostic.set(namespace, bufnr, diagnostics)
end

-- Debounce pemeriksaan selama 500 ms
function M.schedule_check()
    local bufnr = vim.api.nvim_get_current_buf()

    if not vim.api.nvim_buf_is_valid(bufnr) then
        return
    end

    pending[bufnr] = (pending[bufnr] or 0) + 1
    local request = pending[bufnr]

    vim.defer_fn(function()
        if pending[bufnr] ~= request then
            return
        end

        pending[bufnr] = nil

        if vim.api.nvim_buf_is_valid(bufnr)
            and vim.api.nvim_buf_is_loaded(bufnr) then
            M.check(bufnr)
        end
    end, 500)
end

-- Tampilkan semua error dengan format rapi
function M.show_errors()
    local bufnr = vim.api.nvim_get_current_buf()

    local diagnostics = vim.diagnostic.get(bufnr, {
        namespace = namespace
    })

    if #diagnostics == 0 then
        return
    end

    local messages = {
        "PyID Diagnostic",
        "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
        "Ditemukan " .. #diagnostics .. " error:",
        ""
    }

    for _, diagnostic in ipairs(diagnostics) do
        table.insert(
            messages,
            string.format(
                "[ERROR] Baris %d",
                diagnostic.lnum + 1
            )
        )

        table.insert(
            messages,
            "  " .. diagnostic.message
        )

        table.insert(messages, "")
    end

    table.insert(
        messages,
        "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    )

    table.insert(
        messages,
        "Total: " .. #diagnostics .. " error"
    )

    vim.api.nvim_echo({
        {
            table.concat(messages, "\n"),
            "DiagnosticError"
        }
    }, false, {})
end

-- Konfigurasi autocmd
function M.setup()
    vim.api.nvim_create_autocmd({
        "BufWritePost",
        "TextChanged",
        "TextChangedI"
    }, {
        group = group,
        pattern = "*.pyid",
        callback = M.schedule_check
    })

    vim.api.nvim_create_autocmd("CursorHold", {
        group = group,
        pattern = "*.pyid",
        callback = M.show_errors
    })

    vim.api.nvim_create_autocmd("BufWipeout", {
        group = group,
        callback = function(event)
            pending[event.buf] = nil
            vim.diagnostic.reset(namespace, event.buf)
        end
    })
end

return M
