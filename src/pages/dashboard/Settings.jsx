import { useState, useRef } from 'react'
import { useApp } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Modal, Badge, SoundWave, PhotoAvatar } from '../../components/UI'

const PRESETS = [
    { id: 'default', name: 'Standard Chime' },
    { id: 'bell', name: 'School Bell 🔔' },
    { id: 'digital', name: 'Digital Beep 💻' },
    { id: 'gong', name: 'Temple Gong 🎵' },
    { id: 'nature', name: 'Nature Birds 🌿' }
]

export default function Settings() {
    const { data, set, user, setUser, photo, setPhoto, alarmSettings, setAlarmSettings, playAlarm, logout } = useApp()
    const profile = data.profile || {}

    const [tab, setTab] = useState('alarms')
    const [toast, setToast] = useState(null)

    // Alarm state
    const [recording, setRecording] = useState(false)
    const mediaRecorderRef = useRef(null)
    const chunksRef = useRef([])

    const testAlarm = () => {
        playAlarm()
        setToast('Playing alarm test...')
        setTimeout(() => setToast(null), 3000)
    }

    const startRecord = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const mr = new MediaRecorder(stream)
            mediaRecorderRef.current = mr
            chunksRef.current = []
            mr.ondataavailable = e => chunksRef.current.push(e.data)
            mr.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
                const reader = new FileReader()
                reader.onload = ev => {
                    setAlarmSettings({ ...alarmSettings, sound: 'custom', customAudio: ev.target.result })
                    setToast('Custom audio saved!')
                    setTimeout(() => setToast(null), 3000)
                }
                reader.readAsDataURL(blob)
                stream.getTracks().forEach(t => t.stop())
            }
            mr.start()
            setRecording(true)
        } catch (err) {
            alert("Microphone access denied or unavailable.")
        }
    }

    const stopRecord = () => {
        if (mediaRecorderRef.current && recording) {
            mediaRecorderRef.current.stop()
            setRecording(false)
        }
    }

    const handleAudioUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            if (file.size > 2 * 1024 * 1024) return alert('File too large (max 2MB)')
            const reader = new FileReader()
            reader.onload = ev => {
                setAlarmSettings({ ...alarmSettings, sound: 'custom', customAudio: ev.target.result })
                setToast('Custom audio uploaded!')
                setTimeout(() => setToast(null), 3000)
            }
            reader.readAsDataURL(file)
        }
    }

    const [clearConfirm, setClearConfirm] = useState(false)

    const doWipeData = () => {
        localStorage.removeItem('rage_v5_data')
        localStorage.removeItem('ro_photo')
        localStorage.removeItem('ro_alarm')
        window.location.href = '/'
    }

    return (
        <div className="fade-in">
            <PTitle sub="Application preferences and configurations">SETTINGS</PTitle>

            <div style={{ display: 'flex', gap: 12, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
                <button onClick={() => setTab('general')} style={{
                    background: 'transparent', border: 'none', color: tab === 'general' ? 'var(--orange)' : 'var(--muted)',
                    fontSize: '0.85rem', fontWeight: tab === 'general' ? 700 : 400, fontFamily: 'Space Mono', cursor: 'pointer',
                    padding: '6px 12px', borderBottom: tab === 'general' ? '2px solid var(--orange)' : '2px solid transparent'
                }}>GENERAL</button>
                <button onClick={() => setTab('alarms')} style={{
                    background: 'transparent', border: 'none', color: tab === 'alarms' ? 'var(--orange)' : 'var(--muted)',
                    fontSize: '0.85rem', fontWeight: tab === 'alarms' ? 700 : 400, fontFamily: 'Space Mono', cursor: 'pointer',
                    padding: '6px 12px', borderBottom: tab === 'alarms' ? '2px solid var(--orange)' : '2px solid transparent'
                }}>AUDIO & ALARMS</button>
                <button onClick={() => setTab('data')} style={{
                    background: 'transparent', border: 'none', color: tab === 'data' ? 'var(--orange)' : 'var(--muted)',
                    fontSize: '0.85rem', fontWeight: tab === 'data' ? 700 : 400, fontFamily: 'Space Mono', cursor: 'pointer',
                    padding: '6px 12px', borderBottom: tab === 'data' ? '2px solid var(--orange)' : '2px solid transparent'
                }}>DATA & PRIVACY</button>
            </div>

            {tab === 'alarms' && (
                <div className="slide-up">
                    <Card style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: '0.75rem', fontFamily: 'Space Mono', color: 'var(--muted)', letterSpacing: 1, marginBottom: 16 }}>ALARM CONFIGURATION</div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                            <Toggle checked={alarmSettings.enabled} onChange={() => setAlarmSettings({ ...alarmSettings, enabled: !alarmSettings.enabled })} />
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Enable Audio Alarms</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>Play sound when timers or timetable slots start/end.</div>
                            </div>
                        </div>

                        <div style={{ opacity: alarmSettings.enabled ? 1 : 0.4, pointerEvents: alarmSettings.enabled ? 'auto' : 'none', transition: 'all 0.2s' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                                <div>
                                    <label style={{ fontSize: '0.65rem', fontFamily: 'Space Mono', color: 'var(--muted)', display: 'block', marginBottom: 8 }}>CHOOSE SOUND</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        {PRESETS.map(p => (
                                            <div key={p.id} onClick={() => { setAlarmSettings({ ...alarmSettings, sound: p.id }); testAlarm() }}
                                                className="card-hover" style={{
                                                    padding: '10px 14px', background: 'var(--card2)', border: alarmSettings.sound === p.id ? '1px solid var(--orange)' : '1px solid var(--border)',
                                                    borderRadius: 4, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                                }}>
                                                <span style={{ fontSize: '0.85rem', fontWeight: alarmSettings.sound === p.id ? 700 : 400, color: alarmSettings.sound === p.id ? 'var(--orange)' : 'var(--text)' }}>
                                                    {p.name}
                                                </span>
                                                {alarmSettings.sound === p.id && <SoundWave playing={true} />}
                                            </div>
                                        ))}
                                        <div onClick={() => setAlarmSettings({ ...alarmSettings, sound: 'custom' })}
                                            style={{
                                                padding: '10px 14px', background: 'var(--card2)', border: alarmSettings.sound === 'custom' ? '1px solid var(--orange)' : '1px solid var(--border)',
                                                borderRadius: 4, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                            }}>
                                            <span style={{ fontSize: '0.85rem', fontWeight: alarmSettings.sound === 'custom' ? 700 : 400, color: alarmSettings.sound === 'custom' ? 'var(--orange)' : 'var(--text)' }}>
                                                🎤 Custom Recording
                                            </span>
                                            {alarmSettings.sound === 'custom' && <SoundWave playing={true} />}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label style={{ fontSize: '0.65rem', fontFamily: 'Space Mono', color: 'var(--muted)', display: 'block', marginBottom: 8 }}>VOLUME LEVEL</label>
                                    <input type="range" min="0" max="1" step="0.05" value={alarmSettings.volume} onChange={e => setAlarmSettings({ ...alarmSettings, volume: parseFloat(e.target.value) })}
                                        style={{ width: '100%', marginBottom: 12 }} />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>
                                        <span>0%</span>
                                        <span>{Math.round(alarmSettings.volume * 100)}%</span>
                                    </div>

                                    <div style={{ marginTop: 24 }}>
                                        <Btn ghost onClick={testAlarm} style={{ width: '100%' }} className="btn-press">🔊 Test Current Alarm</Btn>
                                    </div>
                                </div>
                            </div>

                            {alarmSettings.sound === 'custom' && (
                                <div className="slide-up" style={{ padding: 16, borderTop: '1px solid var(--border)', marginTop: 16, background: 'var(--card2)', borderRadius: 4 }}>
                                    <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 12 }}>Custom Audio Source</div>

                                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                                        <div style={{ flex: 1, minWidth: 200 }}>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>Record from Microphone</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                {recording ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                        <Btn ghost onClick={stopRecord} style={{ color: 'var(--red)', borderColor: 'var(--red)' }} className="pulse">⏹️ Stop Recording</Btn>
                                                        <SoundWave playing={true} />
                                                    </div>
                                                ) : (
                                                    <Btn ghost onClick={startRecord}>🎙️ Start Recording</Btn>
                                                )}
                                            </div>
                                        </div>

                                        <div style={{ flex: 1, minWidth: 200, borderLeft: '1px solid var(--border)', paddingLeft: 16 }}>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>Upload Audio File (MP3/WAV, Max 2MB)</div>
                                            <label style={{ display: 'inline-block' }}>
                                                <div style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem', textAlign: 'center', transition: 'all 0.2s' }} className="hover-orange">
                                                    📁 Choose File
                                                </div>
                                                <input type="file" accept="audio/*" onChange={handleAudioUpload} style={{ display: 'none' }} />
                                            </label>
                                        </div>
                                    </div>

                                    {alarmSettings.customAudio && (
                                        <div style={{ marginTop: 16, padding: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid var(--green)', borderRadius: 4, fontSize: '0.75rem', color: 'var(--green)' }}>
                                            ✅ Custom audio loaded successfully.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </Card>
                </div>
            )}

            {tab === 'general' && (
                <div className="slide-up">
                    <Card style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: '0.75rem', fontFamily: 'Space Mono', color: 'var(--muted)', letterSpacing: 1, marginBottom: 16 }}>PROFILE & INFO</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                            <PhotoAvatar photo={photo} letter={user?.name?.[0]} avatarColor={profile.avatarColor} size={80} />
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '1.2rem', fontFamily: 'Bebas Neue', letterSpacing: 1 }}>{user?.name}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{user?.email || 'Guest User'}</div>
                                <div style={{ fontSize: '0.75rem', fontFamily: 'Space Mono', color: 'var(--orange)', marginTop: 4 }}>@{user?.username}</div>
                            </div>
                        </div>
                        <div style={{ marginTop: 24 }}>
                            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>To edit your profile, please visit the Profile page.</div>
                            <Btn ghost onClick={() => window.location.hash = '#/app/profile'} className="btn-press">Go to Profile →</Btn>
                        </div>
                    </Card>

                    <Card>
                        <div style={{ fontSize: '0.75rem', fontFamily: 'Space Mono', color: 'var(--muted)', letterSpacing: 1, marginBottom: 16 }}>APPEARANCE</div>
                        <div style={{ fontSize: '0.85rem', marginBottom: 8 }}>Theme is controlled by the toggle in the top navigation bar.</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>RAGE OS v6 (Antigravity Edition) comes with a brand new dark UI system.</div>
                    </Card>
                </div>
            )}

            {tab === 'data' && (
                <div className="slide-up">
                    <Card style={{ marginBottom: 20, borderColor: 'rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.02)' }}>
                        <div style={{ fontSize: '0.75rem', fontFamily: 'Space Mono', color: 'var(--red)', letterSpacing: 1, marginBottom: 16 }}>DANGER ZONE</div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 4 }}>Erase All Data</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 16 }}>
                            This will permanently delete all your sessions, habits, goals, timetable, and settings from local storage.
                        </div>
                        <Btn ghost style={{ color: 'var(--red)', borderColor: 'var(--red)' }} onClick={() => setClearConfirm(true)}>⚠️ Wipe Everything</Btn>
                    </Card>
                </div>
            )}

            {clearConfirm && (
                <Modal title="Are you sure?" onClose={() => setClearConfirm(false)}>
                    <div style={{ marginBottom: 16, fontSize: '0.9rem' }}>This action cannot be undone. All data will be lost forever.</div>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                        <Btn ghost onClick={() => setClearConfirm(false)}>Cancel</Btn>
                        <Btn style={{ background: 'var(--red)', color: 'white' }} onClick={doWipeData}>Yes, Wipe Data</Btn>
                    </div>
                </Modal>
            )}

            {toast && (
                <div className="slide-up" style={{
                    position: 'fixed', bottom: '28px', right: '28px',
                    background: 'var(--card)', border: '1px solid var(--border-hot)',
                    padding: '14px 20px', zIndex: 999, maxWidth: '320px',
                    boxShadow: '0 8px 32px rgba(232,93,4,0.15)', borderRadius: 4
                }}>
                    <span style={{ color: 'var(--orange)' }}>ℹ️ </span>
                    <span style={{ fontSize: '0.88rem' }}>{toast}</span>
                </div>
            )}
        </div>
    )
}
