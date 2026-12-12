(function () {
  const FF = (window.FF = window.FF || {});
  const CLIENT_ID = 'a8d21753e6924e9bbd555d83b437ccce';
  const REDIRECT_URI = 'focusflow://spotify-callback';
  const TOKEN_KEY = 'ff_sp_tokens_v1';
  const VERIFIER_KEY = 'ff_sp_pkce_verifier';
  const SCOPES = [
    'user-read-playback-state',
    'user-modify-playback-state',
    'user-read-currently-playing',
    'user-read-recently-played',
    'user-library-read',
    'user-library-modify',
    'playlist-read-private',
    'playlist-read-collaborative'
  ].join(' ');

  function base64UrlEncode(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function generateVerifier() {
    const arr = new Uint8Array(48);
    crypto.getRandomValues(arr);
    return base64UrlEncode(arr);
  }

  async function sha256Challenge(verifier) {
    const data = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return base64UrlEncode(digest);
  }

  function getTokens() {
    try { return JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null'); } catch (_) { return null; }
  }

  function saveTokens(tok) {
    localStorage.setItem(TOKEN_KEY, JSON.stringify(tok));
  }

  function disconnect() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(VERIFIER_KEY);
    FF.Utils.showToast('Spotify account disconnected.');
    window.dispatchEvent(new CustomEvent('ff-native-media-update'));
  }

  function isConnected() {
    const t = getTokens();
    return Boolean(t && t.refreshToken);
  }

  async function startLogin() {
    if (!window.crypto?.subtle) {
      FF.Utils.showToast('Secure crypto unavailable in this browser.');
      return;
    }
    const verifier = generateVerifier();
    localStorage.setItem(VERIFIER_KEY, verifier);
    const challenge = await sha256Challenge(verifier);
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: CLIENT_ID,
      scope: SCOPES,
      redirect_uri: REDIRECT_URI,
      code_challenge_method: 'S256',
      code_challenge: challenge
    });
    const url = `https://accounts.spotify.com/authorize?${params.toString()}`;
    if (FF.Native?.isNativeAndroid()) FF.Native.openExternalUrl(url);
    else window.open(url, '_blank');
  }

  async function handleAuthCallback(code, err) {
    if (err) {
      FF.Utils.showToast(`Spotify login failed: ${err}`);
      return false;
    }
    if (!code) return false;
    const verifier = localStorage.getItem(VERIFIER_KEY);
    if (!verifier) {
      FF.Utils.showToast('Spotify login session expired. Tap Connect Spotify again.');
      return false;
    }
    try {
      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: CLIENT_ID,
          grant_type: 'authorization_code',
          code,
          redirect_uri: REDIRECT_URI,
          code_verifier: verifier
        })
      });
      const json = await res.json();
      if (!res.ok || !json.access_token) {
        FF.Utils.showToast(`Spotify token error: ${json.error_description || json.error || 'failed'}`);
        return false;
      }
      saveTokens({
        accessToken: json.access_token,
        refreshToken: json.refresh_token || '',
        expiresAt: Date.now() + Number(json.expires_in || 3600) * 1000
      });
      localStorage.removeItem(VERIFIER_KEY);
      FF.Utils.showToast('Spotify connected! Full controls unlocked.');
      window.dispatchEvent(new CustomEvent('ff-native-media-update'));
      return true;
    } catch (_) {
      FF.Utils.showToast('Network error finishing Spotify sign-in.');
      return false;
    }
  }

  async function getValidToken() {
    const tok = getTokens();
    if (!tok) return null;
    if (tok.accessToken && tok.expiresAt > Date.now() + 60000) return tok.accessToken;
    if (!tok.refreshToken) return null;

    try {
      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: CLIENT_ID,
          grant_type: 'refresh_token',
          refresh_token: tok.refreshToken
        })
      });
      const json = await res.json();
      if (!res.ok || !json.access_token) {
        if (json.error === 'invalid_grant') localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      const next = {
        accessToken: json.access_token,
        refreshToken: json.refresh_token || tok.refreshToken,
        expiresAt: Date.now() + Number(json.expires_in || 3600) * 1000
      };
      saveTokens(next);
      return next.accessToken;
    } catch (_) {
      return null;
    }
  }

  async function api(path, method = 'GET', body = null) {
    const token = await getValidToken();
    if (!token) return { ok: false, status: 401 };
    const opts = {
      method,
      headers: { Authorization: `Bearer ${token}` }
    };
    if (body !== null) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(`https://api.spotify.com/v1${path}`, opts);
    if (res.status === 204) return { ok: true, status: 204, data: null };
    let data = null;
    try { data = await res.json(); } catch (_) {}
    if (res.status === 403 && method !== 'GET') {
      FF.Utils.showToast('Spotify Premium is required for remote API control.');
    }
    return { ok: res.ok, status: res.status, data };
  }

  async function fetchPlaybackBundle() {
    if (!isConnected() || !navigator.onLine) return null;
    const pRes = await api('/me/player');
    if (!pRes.ok && pRes.status === 401) return null;

    const out = {
      apiConnected: true,
      hasActivePlayer: Boolean(pRes.data && pRes.data.item),
      shuffleState: Boolean(pRes.data?.shuffle_state),
      repeatState: pRes.data?.repeat_state || 'off',
      trackId: pRes.data?.item?.id || '',
      trackUri: pRes.data?.item?.uri || '',
      isLiked: false,
      nextTitle: '',
      nextArt: '',
      prevTitle: '',
      prevArt: '',
      activeDeviceName: pRes.data?.device?.name || '',
      volumePercent: typeof pRes.data?.device?.volume_percent === 'number' ? pRes.data.device.volume_percent : null
    };

    const [qRes, rRes, lRes] = await Promise.all([
      api('/me/player/queue'),
      api('/me/player/recently-played?limit=2'),
      out.trackUri ? api(`/me/library/contains?uris=${encodeURIComponent(out.trackUri)}`) : Promise.resolve({ ok: false })
    ]);

    if (qRes.ok && qRes.data?.queue?.length) {
      const nxt = qRes.data.queue[0];
      out.nextTitle = nxt?.name || '';
      out.nextArt = nxt?.album?.images?.[1]?.url || nxt?.album?.images?.[0]?.url || '';
    }
    if (rRes.ok && rRes.data?.items?.length) {
      const items = rRes.data.items;
      const pick = (items[0]?.track?.id === out.trackId && items[1]) ? items[1].track : items[0]?.track;
      if (pick) {
        out.prevTitle = pick.name || '';
        out.prevArt = pick.album?.images?.[1]?.url || pick.album?.images?.[0]?.url || '';
      }
    }
    if (lRes.ok && Array.isArray(lRes.data)) {
      out.isLiked = Boolean(lRes.data[0]);
    }
    return out;
  }

  async function toggleLike(trackUri, currentlyLiked) {
    if (!trackUri) return null;
    const res = await api(`/me/library?uris=${encodeURIComponent(trackUri)}`, currentlyLiked ? 'DELETE' : 'PUT');
    return res.ok ? !currentlyLiked : null;
  }

  async function setShuffle(nextState) {
    return (await api(`/me/player/shuffle?state=${Boolean(nextState)}`, 'PUT')).ok;
  }

  async function setRepeat(nextMode) {
    return (await api(`/me/player/repeat?state=${encodeURIComponent(nextMode)}`, 'PUT')).ok;
  }

  async function getPlaylists() {
    const res = await api('/me/playlists?limit=20');
    if (!res.ok || !res.data?.items) return [];
    return res.data.items.filter(Boolean).map((p) => ({
      id: p.id,
      name: p.name,
      uri: p.uri,
      image: p.images?.[0]?.url || '',
      tracksTotal: p.tracks?.total || 0
    }));
  }

  async function playContext(contextUri) {
    const res = await api('/me/player/play', 'PUT', { context_uri: contextUri });
    if (res.ok) return true;
    if (FF.Native?.isNativeAndroid()) {
      FF.Native.openSpotifyUri(contextUri);
      return true;
    }
    return false;
  }

  async function getDevices() {
    const res = await api('/me/player/devices');
    return res.ok && res.data?.devices ? res.data.devices : [];
  }

  async function transferDevice(deviceId) {
    return (await api('/me/player', 'PUT', { device_ids: [deviceId], play: true })).ok;
  }

  FF.SpotifyAPI = {
    CLIENT_ID,
    REDIRECT_URI,
    isConnected,
    startLogin,
    handleAuthCallback,
    disconnect,
    fetchPlaybackBundle,
    toggleLike,
    setShuffle,
    setRepeat,
    getPlaylists,
    playContext,
    getDevices,
    transferDevice
  };
})();
