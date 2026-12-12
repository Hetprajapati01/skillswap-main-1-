import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/UserCard';
import Loader from '../components/Loader';
import { connectSocket } from '../services/socket';
import toast from 'react-hot-toast';

export default function Chat() {
  const { user } = useAuth(),
    [params, setParams] = useSearchParams();

  const [swaps, setSwaps] = useState([]),
    [messages, setMessages] = useState([]),
    [text, setText] = useState(''),
    [loading, setLoading] = useState(true),
    [sending, setSending] = useState(false);

  const bottom = useRef(null);
  const selected = params.get('swap');

  const active = useMemo(
    () => swaps.filter(s => s.status === 'accepted'),
    [swaps]
  );

  useEffect(() => {
    api.get('/swaps')
      .then(r => {
        setSwaps(r.data.swaps);
        const choices = r.data.swaps.filter(s => s.status === 'accepted');
        if (!params.get('swap') && choices[0])
          setParams({ swap: choices[0]._id }, { replace: true });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;

    let alive = true;
    setMessages([]);

    api.get(`/messages/${selected}`)
      .then(r => alive && setMessages(r.data.messages))
      .catch(e => e.response?.status === 403 && toast.error('That chat is not available'))
      .finally(() => alive && bottom.current?.scrollIntoView({ behavior: 'smooth' }));

    const socket = connectSocket(localStorage.getItem('skill-swap-token'));
    socket.emit('joinRoom', selected);

    const receive = m => {
      if (m.swapRequest === selected || m.swapRequest?._id === selected)
        setMessages(prev => prev.some(x => x._id === m._id) ? prev : [...prev, m]);
    };

    socket.on('receiveMessage', receive);

    return () => {
      alive = false;
      socket.off('receiveMessage', receive);
    };
  }, [selected]);

 useEffect(() => {
  bottom.current?.scrollIntoView({ behavior: 'smooth' });
}, [messages]);

  const current = active.find(s => s._id === selected),
    other = current
      ? (String(current.sender?._id) === user?._id ? current.receiver : current.sender)
      : null;

  const send = async e => {
    e.preventDefault();
    if (!text.trim()) return;

    setSending(true);

    try {
      const { data } = await api.post(`/messages/${selected}`, { text });

      setMessages(prev =>
        prev.some(m => m._id === data.message._id)
          ? prev
          : [...prev, data.message]
      );

      setText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Message could not be sent');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <main className="page-shell chat-page">
      <div className="page-heading">
        <span className="eyebrow">A SPACE TO SHARE</span>
        <h1>
          Let the good<br />
          <em>conversation</em> flow.
        </h1>
      </div>

      <div className="chat-layout">
        <aside className="chat-sidebar">
          <div className="chat-side-head">
            <strong>Your active swaps</strong>
            <span>{active.length}</span>
          </div>

          {active.length
            ? active.map(s => {
                const person = String(s.sender?._id) === user?._id
                  ? s.receiver
                  : s.sender;

                return (
                  <button
                    key={s._id}
                    onClick={() => setParams({ swap: s._id })}
                    className={`chat-person ${selected === s._id ? 'selected' : ''}`}
                  >
                    <Avatar user={person} />
                    <span>
                      <strong>{person?.name}</strong>
                      <small>{s.skillOffered} ↔ {s.skillRequested}</small>
                    </span>
                    <i />
                  </button>
                );
              })
            : <div className="chat-empty">Accepted swaps will show up here.</div>}
        </aside>

        <section className="chat-window">
          {current ? (
            <>
              <header className="chat-header">
                <Avatar user={other} />
                <div>
                  <strong>{other?.name}</strong>
                  <span>{current.skillOffered} ↔ {current.skillRequested}</span>
                </div>
                <span className="status status-accepted">active swap</span>
              </header>

              <div className="message-list">
                {messages.length
                  ? messages.map(m => {
                      const mine = String(m.sender?._id || m.sender) === user?._id;

                      return (
                        <div
                          className={`message-row ${mine ? 'mine' : ''}`}
                          key={m._id}
                        >
                          <div className="message-bubble">
                            <p>{m.text}</p>
                            <time>
                              {new Date(m.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </time>
                          </div>
                        </div>
                      );
                    })
                  : (
                    <div className="chat-start">
                      <span>↗</span>
                      <h3>Say hello to {other?.name.split(' ')[0]}.</h3>
                      <p>Great exchanges begin with a simple message.</p>
                    </div>
                  )}

                <div ref={bottom} />
              </div>

              <form className="message-compose" onSubmit={send}>
                <input
                  value={text}
                  maxLength="2000"
                  onChange={e => setText(e.target.value)}
                  placeholder="Write a message…"
                  aria-label="Message"
                />
                <button
                  className="button button-dark"
                  disabled={sending || !text.trim()}
                >
                  Send ↗
                </button>
              </form>
            </>
          ) : (
            <div className="chat-empty-state">
              <div>↔</div>
              <h2>Your next great conversation starts with a swap.</h2>
              <p>Accept or send a request to open a chat.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}