document.addEventListener('DOMContentLoaded', () => {
  // Global State (Equivalent to React Context/State)
  const state = {
    theme: localStorage.getItem('theme') || 'light',
    activeSection: 'hero',
    
    // Lectures tab & search state
    activeLectureTab: 'playlists',
    lectureSearchQuery: '',
    
    // Audio Player & Queue state
    playbackQueue: [],
    currentQueueIndex: -1,
    isPlaying: false,
    speed: 1.0,
    isMuted: false,
    volume: 0.8,
    
    // Quotes Carousel state
    activeQuoteIndex: 0,
    quoteInterval: null,
    
    // Self-Reformation Tool state
    currentReformationStep: 0,
    checkedOptions: {}
  };

  // Build unified flat array of all lectures for search & flat playback
  const allLecturesList = [];
  YAQOUB_CONFIG.playlists.forEach(pl => {
    pl.lectures.forEach(l => {
      allLecturesList.push({
        ...l,
        seriesId: pl.id,
        seriesName: pl.title,
        isStandalone: false
      });
    });
  });
  YAQOUB_CONFIG.standalones.forEach(l => {
    allLecturesList.push({
      ...l,
      seriesId: 'standalone',
      seriesName: 'محاضرة مستقلة',
      isStandalone: true
    });
  });

  // Cache DOM Elements
  const DOM = {
    html: document.documentElement,
    header: document.getElementById('header'),
    navMenu: document.getElementById('nav-menu'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    themeToggleBtn: document.getElementById('theme-toggle'),
    
    // Hero Search
    globalSearchInput: document.getElementById('global-search-input'),
    globalSearchBtn: document.getElementById('global-search-btn'),
    
    // Quotes Carousel
    quotesContainer: document.getElementById('quotes-container'),
    
    // Timeline
    biographyTimeline: document.getElementById('biography-timeline'),
    
    // Lectures Section
    lectureTabs: document.getElementById('lecture-tabs'),
    lecturesGrid: document.getElementById('lectures-grid'),
    lectureSearch: document.getElementById('lecture-search'),
    
    // Playlist Modal
    playlistModal: document.getElementById('playlist-modal'),
    playlistModalTitle: document.getElementById('playlist-modal-title'),
    playlistModalDesc: document.getElementById('playlist-modal-desc'),
    playlistTracksList: document.getElementById('playlist-tracks-list'),
    playlistModalClose: document.getElementById('playlist-modal-close'),
    btnPlayAllPlaylist: document.getElementById('btn-play-all-playlist'),
    
    // Books
    booksGrid: document.getElementById('books-grid'),
    
    // Self-Reformation Tool
    reformationTool: document.getElementById('reformation-tool'),
    

    
    // Audio Player
    audioElement: document.getElementById('main-audio-element'),
    playerBar: document.getElementById('audio-player-bar'),
    playerTrackTitle: document.getElementById('player-track-title'),
    playerTrackSeries: document.getElementById('player-track-series'),
    playerBtnPrev: document.getElementById('player-btn-prev'),
    playerBtnPlay: document.getElementById('player-btn-play'),
    playerBtnNext: document.getElementById('player-btn-next'),
    playerBtnSpeed: document.getElementById('player-btn-speed'),
    playerCurrentTime: document.getElementById('player-current-time'),
    playerTotalTime: document.getElementById('player-total-time'),
    playerProgressContainer: document.getElementById('player-progress-container'),
    playerProgressFill: document.getElementById('player-progress-fill'),
    playerBtnMute: document.getElementById('player-btn-mute'),
    playerVolumeContainer: document.getElementById('player-volume-container'),
    playerVolumeFill: document.getElementById('player-volume-fill'),
    playerBtnClose: document.getElementById('player-btn-close'),
    
    currentYear: document.getElementById('current-year')
  };

  // Set current year in footer
  DOM.currentYear.textContent = new Date().getFullYear();

  // ==========================================================================
  // 1. Theme Management (Light / Dark)
  // ==========================================================================
  function initTheme() {
    DOM.html.setAttribute('data-theme', state.theme);
    updateThemeIcon();
    
    DOM.themeToggleBtn.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      DOM.html.setAttribute('data-theme', state.theme);
      localStorage.setItem('theme', state.theme);
      updateThemeIcon();
    });
  }

  function updateThemeIcon() {
    const icon = DOM.themeToggleBtn.querySelector('i');
    if (state.theme === 'light') {
      icon.className = 'fa-solid fa-moon'; // show moon to switch to dark
    } else {
      icon.className = 'fa-solid fa-sun'; // show sun to switch to light
    }
  }

  // ==========================================================================
  // 2. Navigation & Header Sticky Behavior
  // ==========================================================================
  function initNavigation() {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        DOM.header.classList.add('header-scrolled');
      } else {
        DOM.header.classList.remove('header-scrolled');
      }
      
      // Update active nav link based on scroll position
      const sections = document.querySelectorAll('section');
      let currentSectionId = 'hero';
      
      sections.forEach(sec => {
        const top = sec.offsetTop - 120;
        const bottom = top + sec.offsetHeight;
        if (window.scrollY >= top && window.scrollY < bottom) {
          currentSectionId = sec.getAttribute('id');
        }
      });
      
      if (state.activeSection !== currentSectionId) {
        state.activeSection = currentSectionId;
        updateActiveNavLink();
      }
    });

    DOM.mobileMenuBtn.addEventListener('click', () => {
      DOM.navMenu.classList.toggle('open');
      const icon = DOM.mobileMenuBtn.querySelector('i');
      if (DOM.navMenu.classList.contains('open')) {
        icon.className = 'fa-solid fa-xmark';
      } else {
        icon.className = 'fa-solid fa-bars';
      }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        DOM.navMenu.classList.remove('open');
        DOM.mobileMenuBtn.querySelector('i').className = 'fa-solid fa-bars';
        
        document.querySelectorAll('.nav-link').forEach(nl => nl.classList.remove('active'));
        e.target.classList.add('active');
      });
    });
  }

  function updateActiveNavLink() {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${state.activeSection}`) {
        link.classList.add('active');
      }
    });
  }

  // ==========================================================================
  // 3. Quotes Slider (Carousel)
  // ==========================================================================
  function renderQuotes() {
    let slidesHtml = '';
    let dotsHtml = '';
    
    YAQOUB_CONFIG.quotes.forEach((quote, index) => {
      const activeClass = index === 0 ? 'active' : '';
      slidesHtml += `
        <div class="quote-slide ${activeClass}" data-index="${index}">
          <i class="fa-solid fa-quote-right quote-icon"></i>
          <p class="quote-text">"${quote.text}"</p>
          <span class="quote-author">${quote.source}</span>
        </div>
      `;
      dotsHtml += `
        <span class="quote-dot ${activeClass}" data-index="${index}"></span>
      `;
    });
    
    DOM.quotesContainer.innerHTML = `
      ${slidesHtml}
      <div class="quote-nav">${dotsHtml}</div>
    `;

    startQuoteTimer();

    DOM.quotesContainer.querySelector('.quote-nav').addEventListener('click', (e) => {
      if (e.target.classList.contains('quote-dot')) {
        const index = parseInt(e.target.getAttribute('data-index'), 10);
        changeQuote(index);
        startQuoteTimer();
      }
    });
  }

  function startQuoteTimer() {
    if (state.quoteInterval) clearInterval(state.quoteInterval);
    state.quoteInterval = setInterval(() => {
      let nextIndex = state.activeQuoteIndex + 1;
      if (nextIndex >= YAQOUB_CONFIG.quotes.length) {
        nextIndex = 0;
      }
      changeQuote(nextIndex);
    }, 6000);
  }

  function changeQuote(index) {
    state.activeQuoteIndex = index;
    const slides = DOM.quotesContainer.querySelectorAll('.quote-slide');
    const dots = DOM.quotesContainer.querySelectorAll('.quote-dot');
    
    slides.forEach(slide => {
      slide.classList.remove('active');
      if (parseInt(slide.getAttribute('data-index'), 10) === index) {
        slide.classList.add('active');
      }
    });
    
    dots.forEach(dot => {
      dot.classList.remove('active');
      if (parseInt(dot.getAttribute('data-index'), 10) === index) {
        dot.classList.add('active');
      }
    });
  }

  // ==========================================================================
  // 4. Biography Timeline Rendering
  // ==========================================================================
  function renderTimeline() {
    let timelineHtml = '';
    YAQOUB_CONFIG.biography.forEach((event, index) => {
      const positionClass = index % 2 === 0 ? 'timeline-item-right' : 'timeline-item-left';
      const iconType = index === 0 ? 'fa-baby' : 
                       index === YAQOUB_CONFIG.biography.length - 1 ? 'fa-award' : 'fa-book-open-reader';
                       
      timelineHtml += `
        <div class="timeline-item ${positionClass}">
          <div class="timeline-icon">
            <i class="fa-solid ${iconType}"></i>
          </div>
          <div class="timeline-content">
            <div class="timeline-date">${event.year}</div>
            <h3 class="timeline-title">${event.title}</h3>
            <p class="timeline-desc">${event.desc}</p>
          </div>
        </div>
      `;
    });
    DOM.biographyTimeline.innerHTML = timelineHtml;
  }

  // ==========================================================================
  // 5. Structured Lectures tabs & Grids rendering
  // ==========================================================================
  function renderLectures() {
    // Bind Tab Click events
    DOM.lectureTabs.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        // Tab visual switch
        DOM.lectureTabs.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        const targetTab = e.currentTarget.getAttribute('data-tab');
        e.currentTarget.classList.add('active');
        
        state.activeLectureTab = targetTab;
        updateLecturesView();
      });
    });

    // Initial draw
    updateLecturesView();

    // Bind search input
    DOM.lectureSearch.addEventListener('input', (e) => {
      state.lectureSearchQuery = e.target.value.trim().toLowerCase();
      
      // Auto-switch to 'all' tab if search query is entered, so user sees flat search results
      if (state.lectureSearchQuery !== '' && state.activeLectureTab !== 'all') {
        DOM.lectureTabs.querySelectorAll('.filter-tab').forEach(t => {
          t.classList.remove('active');
          if (t.getAttribute('data-tab') === 'all') t.classList.add('active');
        });
        state.activeLectureTab = 'all';
      }
      
      updateLecturesView();
    });
  }

  function updateLecturesView() {
    DOM.lecturesGrid.innerHTML = ''; // clear grid

    if (state.activeLectureTab === 'playlists') {
      // 1. RENDER PLAYLISTS GRID
      const filteredPlaylists = YAQOUB_CONFIG.playlists.filter(pl => {
        const query = state.lectureSearchQuery;
        return pl.title.toLowerCase().includes(query) || pl.desc.toLowerCase().includes(query);
      });

      if (filteredPlaylists.length === 0) {
        renderNoResults();
        return;
      }

      filteredPlaylists.forEach(pl => {
        const plCard = document.createElement('div');
        plCard.className = 'playlist-card';
        plCard.setAttribute('data-playlist-id', pl.id);
        
        plCard.innerHTML = `
          <div class="playlist-card-header" style="background: ${pl.coverGradient || 'var(--surface-secondary)'}">
            <div class="playlist-card-icon">
              <i class="fa-solid fa-folder-closed"></i>
            </div>
            <span class="playlist-tracks-count">${pl.lectures.length} دروس</span>
          </div>
          <div class="playlist-card-body">
            <h3 class="playlist-card-title">${pl.title}</h3>
            <p class="playlist-card-desc">${pl.desc}</p>
          </div>
          <div class="playlist-card-footer">
            <span>استعراض السلسلة والتفاصيل</span>
            <i class="fa-solid fa-arrow-left"></i>
          </div>
        `;
        
        plCard.addEventListener('click', () => {
          openPlaylistModal(pl.id);
        });

        DOM.lecturesGrid.appendChild(plCard);
      });

    } else if (state.activeLectureTab === 'standalones') {
      // 2. RENDER STANDALONE LECTURES GRID (دروس مستقلة في خانة لوحدها)
      const filteredStandalones = YAQOUB_CONFIG.standalones.filter(l => {
        const query = state.lectureSearchQuery;
        return l.title.toLowerCase().includes(query) || l.desc.toLowerCase().includes(query);
      });

      if (filteredStandalones.length === 0) {
        renderNoResults();
        return;
      }

      filteredStandalones.forEach(lec => {
        const card = document.createElement('div');
        card.className = `lecture-card ${isCurrentlyPlaying(lec.id) ? 'playing' : ''}`;
        card.setAttribute('data-lecture-id', lec.id);
        
        card.innerHTML = `
          <div class="lecture-card-header">
            <span class="standalone-badge"><i class="fa-solid fa-volume-high"></i> محاضرة مستقلة</span>
            <div class="lecture-play-hover btn-play-standalone" data-id="${lec.id}">
              <i class="fa-solid ${isCurrentlyPlaying(lec.id) && state.isPlaying ? 'fa-pause' : 'fa-play'}"></i>
            </div>
            <div class="lecture-meta" style="margin-top: auto;">
              <span><i class="fa-regular fa-clock"></i> ${lec.duration}</span>
              <span><i class="fa-regular fa-eye"></i> ${lec.views}</span>
            </div>
          </div>
          <div class="lecture-card-body">
            <h3 class="lecture-title">${lec.title}</h3>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 5px; height: 2.5rem; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">${lec.desc}</p>
          </div>
          <div class="lecture-card-footer">
            <div class="lecture-action-btn btn-play-standalone" data-id="${lec.id}">
              <i class="fa-solid fa-play-circle"></i> تشغيل الآن
            </div>
            <a href="${lec.audioUrl}" download class="lecture-action-btn" style="color: var(--text-secondary);">
              <i class="fa-solid fa-download"></i> تحميل
            </a>
          </div>
        `;
        
        card.querySelectorAll('.btn-play-standalone').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            playFromFlatQueue(YAQOUB_CONFIG.standalones, lec.id);
          });
        });

        DOM.lecturesGrid.appendChild(card);
      });

    } else {
      // 3. RENDER ALL MATERIAL FLAT SEARCH GRID
      const filteredAll = allLecturesList.filter(l => {
        const query = state.lectureSearchQuery;
        return l.title.toLowerCase().includes(query) || l.seriesName.toLowerCase().includes(query);
      });

      if (filteredAll.length === 0) {
        renderNoResults();
        return;
      }

      filteredAll.forEach(lec => {
        const card = document.createElement('div');
        card.className = `lecture-card ${isCurrentlyPlaying(lec.id) ? 'playing' : ''}`;
        card.setAttribute('data-lecture-id', lec.id);
        
        const badgeClass = lec.isStandalone ? 'standalone-badge' : 'lecture-series-badge';
        const badgeIcon = lec.isStandalone ? '<i class="fa-solid fa-volume-high"></i> ' : '';
        
        card.innerHTML = `
          <div class="lecture-card-header">
            <span class="${badgeClass}">${badgeIcon}${lec.seriesName}</span>
            <div class="lecture-play-hover btn-play-all" data-id="${lec.id}">
              <i class="fa-solid ${isCurrentlyPlaying(lec.id) && state.isPlaying ? 'fa-pause' : 'fa-play'}"></i>
            </div>
            <div class="lecture-meta" style="margin-top: auto;">
              <span><i class="fa-regular fa-clock"></i> ${lec.duration}</span>
              <span><i class="fa-regular fa-eye"></i> ${lec.views}</span>
            </div>
          </div>
          <div class="lecture-card-body">
            <h3 class="lecture-title">${lec.title}</h3>
          </div>
          <div class="lecture-card-footer">
            <div class="lecture-action-btn btn-play-all" data-id="${lec.id}">
              <i class="fa-solid fa-play-circle"></i> تشغيل الآن
            </div>
            <a href="${lec.audioUrl}" download class="lecture-action-btn" style="color: var(--text-secondary);">
              <i class="fa-solid fa-download"></i> تحميل
            </a>
          </div>
        `;
        
        card.querySelectorAll('.btn-play-all').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            playFromFlatQueue(allLecturesList, lec.id);
          });
        });

        DOM.lecturesGrid.appendChild(card);
      });
    }
  }

  function renderNoResults() {
    DOM.lecturesGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">
        <i class="fa-solid fa-folder-open" style="font-size: 2.5rem; color: var(--text-muted); margin-bottom: 15px;"></i>
        <p>عذراً، لم نجد نتائج تطابق خيارات البحث والفلترة الحالية.</p>
      </div>
    `;
  }

  function isCurrentlyPlaying(trackId) {
    if (state.currentQueueIndex === -1 || !state.playbackQueue[state.currentQueueIndex]) return false;
    return state.playbackQueue[state.currentQueueIndex].id === trackId;
  }

  // ==========================================================================
  // 6. Playlist Details Modal Controller
  // ==========================================================================
  function openPlaylistModal(playlistId) {
    const pl = YAQOUB_CONFIG.playlists.find(p => p.id === playlistId);
    if (!pl) return;

    DOM.playlistModalTitle.textContent = pl.title;
    DOM.playlistModalDesc.textContent = pl.desc;
    
    // Draw track list rows
    let rowsHtml = '';
    pl.lectures.forEach((track, index) => {
      const isPlayingTrack = isCurrentlyPlaying(track.id);
      const playingClass = isPlayingTrack ? 'playing' : '';
      const icon = isPlayingTrack && state.isPlaying ? 'fa-pause' : 'fa-play';
      
      rowsHtml += `
        <div class="playlist-track-row ${playingClass}" data-track-id="${track.id}">
          <div class="track-row-left">
            <span class="track-row-num">${index + 1}</span>
            <span class="track-row-title">${track.title}</span>
          </div>
          <div class="track-row-right">
            <span class="track-row-duration"><i class="fa-regular fa-clock"></i> ${track.duration}</span>
            <button class="track-row-btn btn-play-modal-track" data-track-id="${track.id}">
              <i class="fa-solid ${icon}"></i>
            </button>
          </div>
        </div>
      `;
    });
    DOM.playlistTracksList.innerHTML = rowsHtml;

    // Play all playlist tracks sequentially
    DOM.btnPlayAllPlaylist.onclick = () => {
      // Setup the queue with all tracks of this playlist
      const formattedTracks = pl.lectures.map(l => ({
        ...l,
        seriesId: pl.id,
        seriesName: pl.title
      }));
      playFromFlatQueue(formattedTracks, formattedTracks[0].id);
      closePlaylistModal();
    };

    // Row track play buttons
    DOM.playlistTracksList.querySelectorAll('.btn-play-modal-track').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const trackId = btn.getAttribute('data-track-id');
        const formattedTracks = pl.lectures.map(l => ({
          ...l,
          seriesId: pl.id,
          seriesName: pl.title
        }));
        
        const isPlayingTrack = isCurrentlyPlaying(trackId);
        if (isPlayingTrack) {
          if (state.isPlaying) pauseTrack();
          else resumeTrack();
        } else {
          playFromFlatQueue(formattedTracks, trackId);
        }
        
        // Re-draw modal list to update icons
        openPlaylistModal(playlistId);
      });
    });

    DOM.playlistModal.classList.add('active');
  }

  function closePlaylistModal() {
    DOM.playlistModal.classList.remove('active');
  }

  // Close modal bindings
  DOM.playlistModalClose.addEventListener('click', closePlaylistModal);
  DOM.playlistModal.addEventListener('click', (e) => {
    if (e.target === DOM.playlistModal) closePlaylistModal();
  });

  // ==========================================================================
  // 7. Audio Player Controller & State Updaters
  // ==========================================================================
  function playFromFlatQueue(queue, trackId) {
    state.playbackQueue = [...queue];
    const index = queue.findIndex(track => track.id === trackId);
    
    if (index !== -1) {
      playTrack(index);
    }
  }

  function playTrack(queueIndex) {
    if (queueIndex < 0 || queueIndex >= state.playbackQueue.length) return;
    
    state.currentQueueIndex = queueIndex;
    const track = state.playbackQueue[queueIndex];
    
    // Load source
    DOM.audioElement.src = track.audioUrl;
    DOM.audioElement.playbackRate = state.speed;
    DOM.audioElement.volume = state.isMuted ? 0 : state.volume;
    
    // Update player UI
    DOM.playerTrackTitle.textContent = track.title;
    DOM.playerTrackSeries.textContent = track.seriesName;
    
    // Show player bar
    DOM.playerBar.classList.add('active');
    
    // Update highlighted styling in grids
    document.querySelectorAll('.lecture-card').forEach(card => {
      card.classList.remove('playing');
      const id = card.getAttribute('data-lecture-id');
      if (id === track.id) {
        card.classList.add('playing');
        const overlayIcon = card.querySelector('.lecture-play-hover i');
        if (overlayIcon) overlayIcon.className = 'fa-solid fa-pause';
        const cardPlayBtnIcon = card.querySelector('.lecture-card-footer .lecture-action-btn i');
        if (cardPlayBtnIcon) cardPlayBtnIcon.className = 'fa-solid fa-pause-circle';
      }
    });

    resumeTrack();
  }

  function resumeTrack() {
    DOM.audioElement.play().then(() => {
      state.isPlaying = true;
      DOM.playerBtnPlay.querySelector('i').className = 'fa-solid fa-pause';
      updateCurrentPlayingElementsUI();
    }).catch(error => {
      console.log('Playback blocked by browser autoplay rules or source offline:', error);
    });
  }

  function pauseTrack() {
    DOM.audioElement.pause();
    state.isPlaying = false;
    DOM.playerBtnPlay.querySelector('i').className = 'fa-solid fa-play';
    updateCurrentPlayingElementsUI();
  }

  function playNextTrack() {
    if (state.playbackQueue.length === 0 || state.currentQueueIndex === -1) return;
    let nextIdx = state.currentQueueIndex + 1;
    if (nextIdx >= state.playbackQueue.length) {
      nextIdx = 0; // loop
    }
    playTrack(nextIdx);
  }

  function playPrevTrack() {
    if (state.playbackQueue.length === 0 || state.currentQueueIndex === -1) return;
    let prevIdx = state.currentQueueIndex - 1;
    if (prevIdx < 0) {
      prevIdx = state.playbackQueue.length - 1;
    }
    playTrack(prevIdx);
  }

  function updateCurrentPlayingElementsUI() {
    if (state.currentQueueIndex === -1 || !state.playbackQueue[state.currentQueueIndex]) return;
    const currentTrack = state.playbackQueue[state.currentQueueIndex];
    
    // 1. Update general lectures grid icons
    document.querySelectorAll('.lecture-card').forEach(card => {
      const id = card.getAttribute('data-lecture-id');
      const playIcon = card.querySelector('.lecture-play-hover i');
      const footerIcon = card.querySelector('.lecture-card-footer .lecture-action-btn i');
      
      if (id === currentTrack.id) {
        card.classList.add('playing');
        if (state.isPlaying) {
          if (playIcon) playIcon.className = 'fa-solid fa-pause';
          if (footerIcon) footerIcon.className = 'fa-solid fa-pause-circle';
        } else {
          if (playIcon) playIcon.className = 'fa-solid fa-play';
          if (footerIcon) footerIcon.className = 'fa-solid fa-play-circle';
        }
      } else {
        card.classList.remove('playing');
        if (playIcon) playIcon.className = 'fa-solid fa-play';
        if (footerIcon) footerIcon.className = 'fa-solid fa-play-circle';
      }
    });

    // 2. Update modal track rows icons if open
    document.querySelectorAll('.playlist-track-row').forEach(row => {
      const id = row.getAttribute('data-track-id');
      const btnIcon = row.querySelector('.btn-play-modal-track i');
      
      if (id === currentTrack.id) {
        row.classList.add('playing');
        if (btnIcon) btnIcon.className = state.isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play';
      } else {
        row.classList.remove('playing');
        if (btnIcon) btnIcon.className = 'fa-solid fa-play';
      }
    });
  }

  function initAudioPlayer() {
    DOM.audioElement.addEventListener('timeupdate', () => {
      if (!DOM.audioElement.duration) return;
      
      const currentTime = DOM.audioElement.currentTime;
      const duration = DOM.audioElement.duration;
      
      DOM.playerCurrentTime.textContent = formatTime(currentTime);
      const percent = (currentTime / duration) * 100;
      DOM.playerProgressFill.style.width = `${percent}%`;
    });

    DOM.audioElement.addEventListener('loadedmetadata', () => {
      DOM.playerTotalTime.textContent = formatTime(DOM.audioElement.duration);
    });

    DOM.audioElement.addEventListener('ended', () => {
      playNextTrack();
    });

    DOM.playerBtnPlay.addEventListener('click', () => {
      if (state.currentQueueIndex === -1) {
        // play first available track
        if (allLecturesList.length > 0) playFromFlatQueue(allLecturesList, allLecturesList[0].id);
        return;
      }
      
      if (state.isPlaying) pauseTrack();
      else resumeTrack();
    });

    DOM.playerBtnNext.addEventListener('click', playNextTrack);
    DOM.playerBtnPrev.addEventListener('click', playPrevTrack);

    DOM.playerBtnSpeed.addEventListener('click', () => {
      const speeds = [1.0, 1.25, 1.5, 2.0];
      let currentIdx = speeds.indexOf(state.speed);
      currentIdx = (currentIdx + 1) % speeds.length;
      state.speed = speeds[currentIdx];
      
      DOM.audioElement.playbackRate = state.speed;
      DOM.playerBtnSpeed.textContent = `${state.speed}x`;
    });

    DOM.playerBtnMute.addEventListener('click', () => {
      state.isMuted = !state.isMuted;
      DOM.audioElement.muted = state.isMuted;
      
      const icon = DOM.playerBtnMute.querySelector('i');
      if (state.isMuted) {
        icon.className = 'fa-solid fa-volume-xmark';
        DOM.playerVolumeFill.style.width = '0%';
      } else {
        icon.className = 'fa-solid fa-volume-high';
        DOM.playerVolumeFill.style.width = `${state.volume * 100}%`;
      }
    });

    DOM.playerVolumeContainer.addEventListener('click', (e) => {
      const rect = DOM.playerVolumeContainer.getBoundingClientRect();
      let clickPercent = (rect.right - e.clientX) / rect.width;
      if (clickPercent < 0) clickPercent = 0;
      if (clickPercent > 1) clickPercent = 1;
      
      state.volume = clickPercent;
      state.isMuted = false;
      
      DOM.audioElement.volume = state.volume;
      DOM.audioElement.muted = false;
      
      DOM.playerVolumeFill.style.width = `${state.volume * 100}%`;
      DOM.playerBtnMute.querySelector('i').className = 'fa-solid fa-volume-high';
    });

    DOM.playerProgressContainer.addEventListener('click', (e) => {
      if (!DOM.audioElement.duration) return;
      
      const rect = DOM.playerProgressContainer.getBoundingClientRect();
      let clickPercent = (rect.right - e.clientX) / rect.width;
      if (clickPercent < 0) clickPercent = 0;
      if (clickPercent > 1) clickPercent = 1;
      
      DOM.audioElement.currentTime = clickPercent * DOM.audioElement.duration;
    });

    DOM.playerBtnClose.addEventListener('click', () => {
      pauseTrack();
      DOM.playerBar.classList.remove('active');
    });
  }

  function formatTime(seconds) {
    if (isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // ==========================================================================
  // 8. Book Library Grid Rendering
  // ==========================================================================
  function renderBooks() {
    let booksHtml = '';
    YAQOUB_CONFIG.books.forEach(book => {
      booksHtml += `
        <div class="book-card" data-book-id="${book.id}">
          <div class="book-cover-container">
            <div class="book-cover" style="
              width: 130px; 
              height: 180px; 
              background: linear-gradient(45deg, var(--color-wood-dark), var(--bg-tertiary));
              border-right: 5px solid var(--color-gold); 
              display: flex; 
              flex-direction: column;
              justify-content: center;
              align-items: center; 
              padding: 10px; 
              color: var(--text-primary); 
              text-align: center;
              box-shadow: var(--shadow-lg);
              position: relative;
            ">
              <span style="font-family: var(--font-arabic-calligraphy); font-size: 1.1rem; font-weight: 700; margin-bottom: 10px; color: var(--color-gold);">
                ${book.title}
              </span>
              <span style="font-size: 0.65rem; color: var(--text-secondary); position: absolute; bottom: 10px;">
                الشيخ محمد حسين يعقوب
              </span>
            </div>
          </div>
          <div class="book-info">
            <h3 class="book-title">${book.title}</h3>
            <p class="book-desc">${book.desc}</p>
            <span class="book-pages"><i class="fa-regular fa-file-lines"></i> ${book.pages} صفحة</span>
          </div>
          <div class="book-actions">
            <a href="${book.readUrl}" class="book-btn book-btn-read"><i class="fa-regular fa-eye"></i> قراءة</a>
            <a href="${book.downloadUrl}" download class="book-btn book-btn-download"><i class="fa-solid fa-download"></i> تحميل PDF</a>
          </div>
        </div>
      `;
    });
    DOM.booksGrid.innerHTML = booksHtml;
  }

  // ==========================================================================
  // 9. Self-Reformation Tool Wizard (محاسبة النفس والتوبة)
  // ==========================================================================
  function renderReformationTool() {
    const isStep = state.currentReformationStep < YAQOUB_CONFIG.reformationSteps.length;
    let indicatorsHtml = '';
    
    YAQOUB_CONFIG.reformationSteps.forEach((step, idx) => {
      let activeClass = '';
      if (idx === state.currentReformationStep) activeClass = 'active';
      else if (idx < state.currentReformationStep) activeClass = 'completed';
      const icon = idx < state.currentReformationStep ? '<i class="fa-solid fa-check"></i>' : idx + 1;
      
      indicatorsHtml += `<div class="step-dot ${activeClass}">${icon}</div>`;
    });
    
    let contentHtml = '';
    
    if (isStep) {
      const stepData = YAQOUB_CONFIG.reformationSteps[state.currentReformationStep];
      let optionsHtml = '';
      
      stepData.options.forEach((opt, idx) => {
        const optionKey = `${state.currentReformationStep}-${idx}`;
        const isChecked = state.checkedOptions[optionKey] ? 'checked' : '';
        
        optionsHtml += `
          <label class="checklist-item" for="opt-${optionKey}">
            <input type="checkbox" id="opt-${optionKey}" data-step="${state.currentReformationStep}" data-opt="${idx}" ${isChecked}>
            <span>${opt}</span>
          </label>
        `;
      });
      
      contentHtml += `
        <div class="step-indicator">${indicatorsHtml}</div>
        <div class="tool-step active">
          <h3 class="tool-title">${stepData.title}</h3>
          <p style="margin-bottom: 20px; color: var(--text-secondary);">${stepData.question}</p>
          <div class="tool-checklist">
            ${optionsHtml}
          </div>
          <div class="tool-buttons">
            <button class="btn btn-outline" id="reformation-prev-btn" ${state.currentReformationStep === 0 ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}>السابق</button>
            <button class="btn btn-primary" id="reformation-next-btn">التالي</button>
          </div>
        </div>
      `;
    } else {
      let totalOptions = 0;
      let checkedCount = 0;
      YAQOUB_CONFIG.reformationSteps.forEach((s, stepIdx) => {
        s.options.forEach((o, optIdx) => {
          totalOptions++;
          if (state.checkedOptions[`${stepIdx}-${optIdx}`]) {
            checkedCount++;
          }
        });
      });
      
      const percentage = Math.round((checkedCount / totalOptions) * 100);
      let advice = YAQOUB_CONFIG.advices.low;
      if (percentage >= 80) advice = YAQOUB_CONFIG.advices.high;
      else if (percentage >= 40) advice = YAQOUB_CONFIG.advices.medium;
      
      contentHtml += `
        <div class="tool-step active text-center">
          <h3 class="tool-title" style="font-size: 1.8rem; margin-bottom: 10px;">نتيجة محاسبة النفس</h3>
          <p style="color: var(--text-secondary); margin-bottom: 30px;">نسبة تحقيق شروط التوبة العملية وإصلاح القلب</p>
          
          <div class="result-progress-container" style="position: relative;">
            <svg class="progress-circle-svg">
              <circle class="progress-circle-bg" cx="75" cy="75" r="70"></circle>
              <circle class="progress-circle-bar" id="reformation-progress-bar" cx="75" cy="75" r="70"></circle>
            </svg>
            <span class="progress-text" id="reformation-progress-text">0%</span>
          </div>
          
          <div class="result-advice">
            <div class="result-advice-title">${advice.title}</div>
            <p class="result-advice-text">${advice.text}</p>
          </div>
          
          <button class="btn btn-primary" id="reformation-reset-btn"><i class="fa-solid fa-rotate-left"></i> ابدأ المحاسبة من جديد</button>
        </div>
      `;
    }
    
    DOM.reformationTool.innerHTML = contentHtml;
    
    if (isStep) {
      DOM.reformationTool.querySelectorAll('.checklist-item input').forEach(input => {
        input.addEventListener('change', (e) => {
          const step = e.target.getAttribute('data-step');
          const opt = e.target.getAttribute('data-opt');
          state.checkedOptions[`${step}-${opt}`] = e.target.checked;
        });
      });
      
      document.getElementById('reformation-next-btn').addEventListener('click', () => {
        state.currentReformationStep++;
        renderReformationTool();
      });
      
      const prevBtn = document.getElementById('reformation-prev-btn');
      if (state.currentReformationStep > 0) {
        prevBtn.addEventListener('click', () => {
          state.currentReformationStep--;
          renderReformationTool();
        });
      }
    } else {
      setTimeout(() => {
        const circleBar = document.getElementById('reformation-progress-bar');
        const textLabel = document.getElementById('reformation-progress-text');
        
        let totalOptions = 0;
        let checkedCount = 0;
        YAQOUB_CONFIG.reformationSteps.forEach((s, stepIdx) => {
          s.options.forEach((o, optIdx) => {
            totalOptions++;
            if (state.checkedOptions[`${stepIdx}-${optIdx}`]) {
              checkedCount++;
            }
          });
        });
        const percentage = Math.round((checkedCount / totalOptions) * 100);
        const strokeOffset = 440 - (percentage / 100) * 440;
        circleBar.style.strokeDashoffset = strokeOffset;
        
        let count = 0;
        if (percentage > 0) {
          const interval = setInterval(() => {
            count++;
            textLabel.textContent = `${count}%`;
            if (count >= percentage) clearInterval(interval);
          }, 10);
        } else {
          textLabel.textContent = `0%`;
        }
      }, 50);

      document.getElementById('reformation-reset-btn').addEventListener('click', () => {
        state.currentReformationStep = 0;
        state.checkedOptions = {};
        renderReformationTool();
      });
    }
  }

  // ==========================================================================
  // 10. Global Hero Search & Contact Form
  // ==========================================================================
  function initGlobalSearch() {
    const handleGlobalSearch = () => {
      const query = DOM.globalSearchInput.value.trim().toLowerCase();
      if (!query) return;

      DOM.lectureSearch.value = query;
      state.lectureSearchQuery = query;
      
      // Auto-switch to 'all' tab
      DOM.lectureTabs.querySelectorAll('.filter-tab').forEach(t => {
        t.classList.remove('active');
        if (t.getAttribute('data-tab') === 'all') t.classList.add('active');
      });
      state.activeLectureTab = 'all';

      updateLecturesView();
      document.getElementById('lectures').scrollIntoView({ behavior: 'smooth' });
    };

    DOM.globalSearchBtn.addEventListener('click', handleGlobalSearch);
    DOM.globalSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleGlobalSearch();
    });
  }



  // ==========================================================================
  // Application Entry Point / Initialization
  // ==========================================================================
  function init() {
    initTheme();
    initNavigation();
    renderQuotes();
    renderTimeline();
    renderLectures();
    renderBooks();
    renderReformationTool();
    initGlobalSearch();
    initAudioPlayer();
  }

  init();
});
