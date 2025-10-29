import React, { useState, useEffect } from 'react';

const API = 'http://localhost:4000';

export default function CreatePost({ token }) {
  const [mood, setMood] = useState('happy');
  const [text, setText] = useState('');
  const [songUrl, setSongUrl] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [songArtist, setSongArtist] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingPost, setExistingPost] = useState(null);

  // On mount, check whether user already posted today
  useEffect(() => {
    let mounted = true;
    async function checkMine() {
      setLoading(true);
      try {
        const today = new Date().toISOString().slice(0,10);
        const res = await fetch(`${API}/api/posts/mine?date=${today}`, {
          headers: { 'Authorization': 'Bearer ' + token }
        });
        if (res.ok) {
          const p = await res.json();
          if (!mounted) return;
          setExistingPost(p);
        } else {
          // 404 means no post today - ignore
        }
      } catch (err) {
        console.error('checkMine error', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    checkMine();
    return () => { mounted = false; };
  }, [token]);

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    const body = {
      mood, text,
      song: songUrl ? { title: songTitle, artist: songArtist, url: songUrl } : undefined,
      dateFor: new Date().toISOString().slice(0,10)
    };

    try {
      const res = await fetch(`${API}/api/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify(body)
      });
      const j = await res.json();
      if (res.ok) {
        setMsg('发布成功');
        setText('');
        setSongUrl(''); setSongTitle(''); setSongArtist('');
        setExistingPost(j); // disable form after success
      } else if (res.status === 409) {
        // Conflict: already posted today
        setMsg(j.message || '今天已发布心情');
        if (j.existing) setExistingPost(j.existing);
      } else {
        setMsg(j.message || '发布失败');
      }
    } catch (err) {
      console.error('publish error', err);
      setMsg('网络或服务器错误');
    }
  }

  // If existingPost exists, show it and disable the form
  if (loading) return <div>检查今日是否已发布...</div>;
  if (existingPost) {
    return (
      <div style={{ border: '1px solid #eee', padding: 12, marginBottom: 12 }}>
        <h3>今日心情（已发布）</h3>
        <div><strong>{existingPost.author?.username || '你'}</strong> · {new Date(existingPost.createdAt).toLocaleString()}</div>
        <div>心情：{existingPost.mood}</div>
        <div>{existingPost.text}</div>
        {existingPost.song?.url ? (
          <div>
            <div>歌曲：{existingPost.song.title} — {existingPost.song.artist}</div>
            {existingPost.song.url.match(/\.(mp3|wav|ogg)$/i) ? (
              <audio controls src={existingPost.song.url} />
            ) : (
              <a href={existingPost.song.url} target="_blank" rel="noreferrer">打开歌曲链接</a>
            )}
          </div>
        ) : null}
        <div style={{ color: '#666', marginTop: 8 }}>每天只允许发布一条心情。如需修改，请到个人主页（待实现）进行编辑。</div>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <h3>发表今天的心情</h3>
      <label>心情:
        <select value={mood} onChange={e=>setMood(e.target.value)}>
          <option value="happy">快乐</option>
          <option value="sad">难过</option>
          <option value="angry">生气</option>
          <option value="anxious">焦虑</option>
          <option value="neutral">平静</option>
          <option value="excited">兴奋</option>
          <option value="other">其他</option>
        </select>
      </label>
      <br />
      <textarea placeholder="写下今天的心情..." value={text} onChange={e=>setText(e.target.value)} rows={3} />
      <h4>分享一首歌（可选）</h4>
      <input placeholder="歌曲标题" value={songTitle} onChange={e=>setSongTitle(e.target.value)} />
      <br />
      <input placeholder="艺术家" value={songArtist} onChange={e=>setSongArtist(e.target.value)} />
      <br />
      <input placeholder="歌曲链接（spotify/youtube/或音频直链）" value={songUrl} onChange={e=>setSongUrl(e.target.value)} />
      <br />
      <button type="submit">发布</button>
      <div>{msg}</div>
    </form>
  );
}
