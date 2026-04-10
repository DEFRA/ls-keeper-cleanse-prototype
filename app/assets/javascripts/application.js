//
// For guidance on how to add JavaScript see:
// https://prototype-kit.service.gov.uk/docs/adding-css-javascript-and-images
//

window.GOVUKPrototypeKit.documentReady(() => {
  // Select-all checkbox for backlog
  const selectAll = document.getElementById('select-all')
  if (selectAll) {
    selectAll.addEventListener('change', function () {
      const checkboxes = document.querySelectorAll('input[name="selectedIssues"]')
      checkboxes.forEach(cb => { cb.checked = selectAll.checked })
    })
  }
})
