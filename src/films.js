/** Plays a video in its own panel. Nothing is asked of YouTube before that, and without this script the link
    opens the video there. */
for (const link of document.querySelectorAll('[data-film]')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    const film = document.createElement('iframe')
    film.src = `https://www.youtube-nocookie.com/embed/${link.dataset.film}?autoplay=1&rel=0&hl=${document.documentElement.lang}`
    film.title = link.textContent.trim()
    film.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'
    link.replaceWith(film)
    film.focus()
  })
}
