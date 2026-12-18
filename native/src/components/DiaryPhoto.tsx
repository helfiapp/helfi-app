import React, { useEffect, useState } from 'react'
import { AppState, Image, Pressable, Switch, Text, View } from 'react-native'
import { diaryPreview, readDiaryPhoto, type PhotoChoice } from '../lib/diaryPhoto'

const panel = { borderRadius: 14, padding: 14, backgroundColor: '#edf8f0', gap: 8 }
const title = { color: '#163422', fontWeight: '600' as const, fontSize: 16 }
const copy = { color: '#304e3c', lineHeight: 20, fontSize: 14 }

export function MealPhotoSwitch({ choice, disabled, onChange }: {
  choice: PhotoChoice; disabled: boolean; onChange: (value: boolean) => void
}) {
  return <View style={panel}>
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
      <Image source={{ uri: choice.uri }} style={{ width: 48, height: 48, borderRadius: 9 }} accessible={false} />
      <Text style={[title, { flex: 1 }]}>Keep this photo for 7 days</Text>
      <Switch value={choice.keep} disabled={disabled} onValueChange={onChange}
        accessibilityLabel="Keep this photo for 7 days"
        accessibilityHint="Saves a small encrypted copy with this meal. Your meal details stay after the photo expires."
        trackColor={{ false: '#829088', true: '#267245' }} />
    </View>
    <Text style={copy}>Save a small encrypted copy in your diary. Your meal details stay after the photo expires. Leave off to save the meal only.</Text>
  </View>
}

export function SavedMealPhoto({ url, entryId, owner, token }: {
  url: unknown; entryId: string; owner: string; token: string
}) {
  const preview = diaryPreview(url, owner)
  const [visible, setVisible] = useState(false)
  const [image, setImage] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [expired, setExpired] = useState(false)
  const expires = preview?.expires
  const link = preview?.url
  useEffect(() => {
    if (!expires) return
    const timer = setTimeout(() => { setImage(null); setExpired(true) }, Math.max(0, expires - Date.now()))
    const listener = AppState.addEventListener('change', state => {
      if (state !== 'active') { setVisible(false); setImage(null) }
      if (expires <= Date.now()) setExpired(true)
    })
    return () => { clearTimeout(timer); listener.remove() }
  }, [expires])
  useEffect(() => {
    setImage(null)
    setFailed(false)
    if (!visible || !link || expired) return
    const abort = new AbortController()
    const timer = setTimeout(() => { abort.abort(); setFailed(true) }, 15000)
    readDiaryPhoto(entryId, link, owner, token, abort.signal).catch(() => null).then(data => {
      clearTimeout(timer)
      if (!abort.signal.aborted) { setImage(data); setFailed(!data) }
    })
    return () => { abort.abort(); clearTimeout(timer) }
  }, [visible, link, entryId, owner, token, expired])
  if (!preview || expired) return null
  return <View style={panel}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: visible }}
      onPress={() => setVisible(value => !value)} style={{ minHeight: 44, justifyContent: 'center', gap: 4 }}>
      <Text style={title}>{visible ? 'Hide meal photo' : 'View meal photo'}</Text>
      <Text style={copy}>Expires {new Date(preview.expires).toLocaleString()}</Text>
    </Pressable>
    {visible && (failed ? <Text style={copy}>Photo unavailable. Your meal details are saved.</Text>
      : image ? <Image accessibilityLabel="Saved meal photo" source={{ uri: image }} resizeMode="contain"
          onError={() => setFailed(true)} style={{ width: '100%', height: 225, borderRadius: 10 }} />
        : <Text accessibilityLiveRegion="polite" style={copy}>Loading photo…</Text>)}
  </View>
}
