/*
 * Tic-Tac-Toe Link: two browsers, one board, no game server.
 *
 * The host's browser is the master. It owns the game state, checks every move
 * and sends the whole state after each change. The guest only sends requests
 * ("I'd like square 4") and draws what it is told. PeerJS's free public broker
 * introduces the two browsers; after that they talk directly (WebRTC).
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const PREFIX = 'gamesbyrusko-ttt-';
  const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ'; // no I, L or O: easy to misread
  const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const MARK = {
    X: '<svg class="x" viewBox="0 0 100 100"><path d="M14 14 86 86M86 14 14 86"/></svg>',
    O: '<svg class="o" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38"/></svg>',
  };

  // Marks this tab, so a guest who refreshes gets their own seat back instead of "game full".
  const seat = sessionStorage.getItem('ttt-seat') || Math.random().toString(36).slice(2);
  sessionStorage.setItem('ttt-seat', seat);

  let peer = null, conn = null, me = null, code = '', state = null, retry = 0, lastHeard = 0;
  const fresh = (first, score) => ({ board: Array(9).fill(''), turn: first, first, winner: '', line: [], score });

  // ---------------------------------------------------------------- sound
  const audio = {};
  for (const n of ['place', 'win', 'lose', 'join']) { audio[n] = new Audio(`assets/${n}.mp3`); audio[n].volume = 0.6; }
  const play = (n) => { audio[n].currentTime = 0; audio[n].play().catch(() => {}); };

  // ---------------------------------------------------------------- screens
  const show = (id) => {
    for (const s of ['lobby', 'waiting', 'game']) $(s).hidden = s !== id;
    $('leave').hidden = id === 'lobby';
  };
  const say = (t) => { $('msg').textContent = t || ''; };

  const squares = [...Array(9)].map((_, i) => {
    const b = document.createElement('button');
    b.onclick = () => (me === 'X' ? move('X', i) : send({ type: 'move', square: i }));
    $('board').append(b);
    return b;
  });

  function draw(prev) {
    const s = state, live = !!conn && conn.open, over = !!s.winner, mine = live && !over && s.turn === me;
    $('board').className = `${mine ? 'mine' : ''} ${over && s.line.length ? 'over' : ''}`;
    $('board').style.setProperty('--me', me === 'X' ? 'var(--x)' : 'var(--o)');
    squares.forEach((b, i) => {
      const v = s.board[i];
      if (b.dataset.v !== v) { b.dataset.v = v; b.innerHTML = MARK[v] || ''; }
      b.disabled = !mine || !!v;
      b.classList.toggle('win', s.line.includes(i));
      b.setAttribute('aria-label', `Square ${i + 1}: ${v || 'empty'}`);
    });
    $('nameX').textContent = me === 'X' ? 'You (X)' : 'Them (X)';
    $('nameO').textContent = me === 'O' ? 'You (O)' : 'Them (O)';
    $('sx').textContent = s.score.X; $('so').textContent = s.score.O; $('sd').textContent = s.score.draw;
    $('turn').textContent = !live ? 'Connection lost' : s.winner === 'draw' ? "It's a draw"
      : over ? (s.winner === me ? 'You win!' : 'They win this one') : mine ? 'Your turn' : 'Their turn…';
    $('again').hidden = !over || !live;
    if (!prev) return;
    if (over && !prev.winner) play(s.winner === me ? 'win' : s.winner === 'draw' ? 'place' : 'lose');
    else if (s.board.some((v, i) => v && !prev.board[i])) play('place');
  }

  // ---------------------------------------------------------------- rules (host only)
  function move(who, i) {
    const s = state;
    if (!s || s.winner || s.turn !== who || !Number.isInteger(i) || i < 0 || i > 8 || s.board[i] || !conn || !conn.open) return;
    const n = { ...s, board: s.board.slice(), score: { ...s.score } };
    n.board[i] = who;
    const line = LINES.find((l) => l.every((k) => n.board[k] === who));
    if (line) { n.winner = who; n.line = line; n.score[who]++; }
    else if (n.board.every(Boolean)) { n.winner = 'draw'; n.score.draw++; }
    else n.turn = who === 'X' ? 'O' : 'X';
    update(n);
  }
  function again() { if (state && state.winner) update(fresh(state.first === 'X' ? 'O' : 'X', state.score)); }
  function update(next) { const prev = state; state = next; send({ type: 'state', state }); draw(prev); }

  // ---------------------------------------------------------------- link
  const send = (m) => { if (conn && conn.open) conn.send(m); };
  // A closed laptop or dropped Wi-Fi may never report a close, so both sides ping.
  setInterval(() => {
    if (!conn || !conn.open) return;
    send({ type: 'ping' });
    if (Date.now() - lastHeard > 9000) { const c = conn; c.close(); dropped(c); }
  }, 2500);

  function attach(c) {
    conn = c; lastHeard = Date.now();
    c.on('data', (m) => {
      if (c !== conn || !m) return;
      lastHeard = Date.now();
      if (me === 'X') {
        if (m.type === 'move') move('O', m.square);
        else if (m.type === 'again') again();
      } else if (m.type === 'state') {
        const prev = state; state = m.state; retry = 0; say(''); show('game'); draw(prev);
        if (!prev) play('join');
      } else if (m.type === 'full') { leave('That game already has two players.'); }
    });
    c.on('close', () => dropped(c));
    c.on('error', () => dropped(c));
  }
  function dropped(c) {
    if (c !== conn || !me) return;
    conn = null;
    if (state) draw(state);
    if (me === 'X') say(`The other player dropped. They can rejoin with code ${code}.`);
    else { say('Lost the host. Reconnecting…'); rejoin(); }
  }

  function open(id, onOpen, onError) {
    if (typeof Peer === 'undefined') { say('The connection library did not load. Refresh the page.'); return; }
    if (peer) peer.destroy();
    const p = peer = id ? new Peer(id) : new Peer();
    p.on('open', () => { if (p === peer) onOpen(p); });
    p.on('error', (e) => { if (p === peer) onError(e); });
    // The broker link can drop while a game carries on; get it back so rejoining works.
    p.on('disconnected', () => setTimeout(() => { if (p === peer && !p.destroyed && p.disconnected) p.reconnect(); }, 1500));
  }

  function host(reuse, tries = 0) {
    me = 'X'; say('Setting up…');
    code = reuse || [...Array(4)].map(() => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
    open(PREFIX + code, (p) => {
      say('');
      sessionStorage.setItem('ttt-host', code);
      if (!state) { $('roomCode').textContent = code; show('waiting'); }
      if (p.hosting) return; // 'open' fires again after a broker reconnect
      p.hosting = true;
      p.on('connection', (c) => c.on('open', () => {
        if (conn && conn.open && conn.metadata?.seat !== c.metadata?.seat) { c.send({ type: 'full' }); setTimeout(() => c.close(), 500); return; }
        const old = conn; attach(c); if (old) old.close();
        if (!state) state = fresh('X', { X: 0, O: 0, draw: 0 });
        say(''); show('game'); play('join'); send({ type: 'state', state }); draw(null);
      }));
    }, (e) => {
      if (e.type === 'unavailable-id' && tries < 6) {
        // After a refresh the broker may hold our old code for a moment: keep trying it, then pick a new one.
        setTimeout(() => me === 'X' && host(reuse && tries < 5 ? reuse : null, tries + 1), reuse ? 1500 : 0);
      } else if (!state) leave('Could not reach the matchmaking service. Check the internet connection and try again.');
    });
  }

  function join(c) {
    me = 'O'; code = c; say(`Joining ${code}…`);
    history.replaceState(null, '', `#${code}`); // a refresh rejoins
    open(null, (p) => {
      if (conn && conn.open) return;
      const link = p.connect(PREFIX + code, { reliable: true, metadata: { seat } });
      link.on('open', () => attach(link));
      const mine = p;
      setTimeout(() => { if (mine === peer && me === 'O' && !link.open) failed('no-answer'); }, 12000);
    }, (e) => { if (!conn || !conn.open) failed(e.type); });
  }
  function failed(why) {
    if (me !== 'O') return;
    if (state) { rejoin(); return; }
    leave(why === 'peer-unavailable' ? `No game found with code ${code}. Check the code on the host's screen.`
      : 'Could not connect to the host. Check both computers are online, or try putting them on the same Wi-Fi.');
  }
  let rejoinTimer = 0;
  function rejoin() {
    clearTimeout(rejoinTimer);
    if (++retry > 20) { leave('The host is gone.'); return; }
    rejoinTimer = setTimeout(() => me === 'O' && join(code), 2000);
  }

  function leave(why) {
    clearTimeout(rejoinTimer);
    sessionStorage.removeItem('ttt-host');
    me = null; state = null; conn = null; retry = 0;
    if (peer) { peer.destroy(); peer = null; }
    history.replaceState(null, '', location.pathname);
    show('lobby'); say(why);
  }

  // ---------------------------------------------------------------- buttons
  const clean = (s) => s.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  $('host').onclick = () => host();
  $('joinForm').onsubmit = (e) => {
    e.preventDefault();
    const c = clean($('code').value);
    if (c.length === 4) join(c); else say('The code is four letters.');
  };
  $('again').onclick = () => (me === 'X' ? again() : send({ type: 'again' }));
  $('leave').onclick = () => leave('');
  $('copy').onclick = async () => {
    const url = `${location.origin}${location.pathname}#${code}`;
    try { await navigator.clipboard.writeText(url); $('copy').textContent = 'Copied'; setTimeout(() => { $('copy').textContent = 'Copy invite link'; }, 1500); }
    catch { say(url); }
  };

  // An invite link joins straight away; a refreshed host takes its code back.
  const invited = clean(location.hash), mine = sessionStorage.getItem('ttt-host');
  show('lobby');
  if (invited.length === 4) join(invited); else if (mine) host(mine);
})();
