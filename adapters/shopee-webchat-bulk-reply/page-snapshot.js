;(async () => {
  try {
    const params = window.__CRAWSHRIMP_PARAMS__ || {}
    const page = window.__CRAWSHRIMP_PAGE__ || 1
    const keyword = String(params.keyword || '').trim().toLowerCase()
    const maxRows = Math.max(1, Math.min(Number(params.max_rows || 50), 200))
    const now = new Date().toISOString()

    function clean(text) {
      return String(text || '').replace(/s+/g, ' ').trim()
    }

    function visible(el) {
      const rect = el.getBoundingClientRect?.()
      return !!rect && rect.width > 0 && rect.height > 0
    }

    const rows = []
    const tableRows = [...document.querySelectorAll('table tbody tr, table tr')]
      .filter(visible)
      .map((row, index) => {
        const cells = [...row.querySelectorAll('th,td')].map(cell => clean(cell.innerText || cell.textContent))
        return { index, text: cells.filter(Boolean).join(' | ') }
      })
      .filter(item => item.text)

    const cards = tableRows.length ? [] : [...document.querySelectorAll('article, [role="listitem"], li, section, div')]
      .filter(visible)
      .map((el, index) => ({ index, text: clean(el.innerText || el.textContent) }))
      .filter(item => item.text && item.text.length >= 8 && item.text.length <= 500)

    for (const item of [...tableRows, ...cards]) {
      if (keyword && !item.text.toLowerCase().includes(keyword)) continue
      rows.push({
        Platform: 'Shopee Webchat',
        Task: 'page_snapshot',
        Index: rows.length + 1,
        Page: page,
        URL: location.href,
        Text: item.text.slice(0, 500),
        CapturedAt: now,
      })
      if (rows.length >= maxRows) break
    }

    if (!rows.length) {
      rows.push({
        Platform: 'Shopee Webchat',
        Task: 'page_snapshot',
        Index: 1,
        Page: page,
        URL: location.href,
        Text: clean(document.title || location.hostname || 'No visible rows found'),
        CapturedAt: now,
      })
    }

    return {
      success: true,
      data: rows,
      meta: {
        has_more: false,
        shared: {
          ...(window.__CRAWSHRIMP_SHARED__ || {}),
          total_rows: rows.length,
          current_exec_no: rows.length,
        },
      },
    }
  } catch (error) {
    return { success: false, error: error?.message || String(error) }
  }
})()
