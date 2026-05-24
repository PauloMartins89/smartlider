import { useEffect, useState, useCallback } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Switch, TextInput, Alert, ActivityIndicator, Platform,
} from 'react-native'
import { useNavigation } from 'expo-router'
import { supabase } from '../../src/lib/supabase'
import useLiderStore from '../../src/store/useLiderStore'
import { C } from '../../src/lib/theme'

interface ColabRow {
  colaborador_id: string
  nome: string
  matricula: string
  funcao: string
  presente: boolean
  horas_trabalhadas: number
  observacao: string
  id?: string  // mao_obra record id (se já salvo)
}

export default function MaoDeObraScreen() {
  const nav        = useNavigation()
  const turnoAtivo = useLiderStore(s => s.turnoAtivo)
  const [rows,     setRows]    = useState<ColabRow[]>([])
  const [loading,  setLoading] = useState(true)
  const [saving,   setSaving]  = useState(false)

  useEffect(() => { nav.setOptions({ title: 'Mão de Obra' }) }, [])

  const carregar = useCallback(async () => {
    if (!turnoAtivo) return
    setLoading(true)

    // Busca colaboradores da equipe
    const { data: colabs } = await supabase.from('lider_colaboradores')
      .select('id, nome, matricula, funcao')
      .eq('equipe_id', turnoAtivo.equipe_id)
      .eq('ativo', true)
      .order('nome')

    // Busca registros já lançados neste turno
    const { data: lancados } = await supabase.from('lider_mao_obra')
      .select('id, colaborador_id, presente, horas_trabalhadas, observacao')
      .eq('turno_id', turnoAtivo.id)

    const mapa = Object.fromEntries((lancados ?? []).map(l => [l.colaborador_id, l]))

    setRows((colabs ?? []).map(c => ({
      colaborador_id:  c.id,
      nome:            c.nome,
      matricula:       c.matricula ?? '',
      funcao:          c.funcao    ?? '',
      presente:        mapa[c.id]?.presente        ?? true,
      horas_trabalhadas: mapa[c.id]?.horas_trabalhadas ?? 8,
      observacao:      mapa[c.id]?.observacao      ?? '',
      id:              mapa[c.id]?.id,
    })))
    setLoading(false)
  }, [turnoAtivo?.id])

  useEffect(() => { carregar() }, [carregar])

  function update(idx: number, patch: Partial<ColabRow>) {
    setRows(prev => prev.map((r, i) => i === idx ? { ...r, ...patch } : r))
  }

  async function handleSalvar() {
    if (!turnoAtivo) return
    setSaving(true)
    const { data: user } = await supabase.auth.getUser()

    const upserts = rows.map(r => ({
      id:                r.id,
      turno_id:          turnoAtivo.id,
      colaborador_id:    r.colaborador_id,
      presente:          r.presente,
      horas_trabalhadas: r.presente ? r.horas_trabalhadas : 0,
      observacao:        r.observacao,
      criado_por:        user.user?.id,
    }))

    const { error } = await supabase.from('lider_mao_obra').upsert(upserts, { onConflict: 'turno_id,colaborador_id' })

    if (error) Alert.alert('Erro', error.message)
    else       Alert.alert('Sucesso', 'Mão de obra salva com sucesso!')
    setSaving(false)
    carregar()
  }

  if (loading) return <View style={styles.center}><ActivityIndicator color={C.primary} size="large" /></View>

  return (
    <View style={styles.container}>
      <FlatList
        data={rows}
        keyExtractor={r => r.colaborador_id}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nome}>{item.nome}</Text>
                <Text style={styles.funcao}>{item.matricula} · {item.funcao}</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Switch
                  value={item.presente}
                  onValueChange={v => update(index, { presente: v })}
                  trackColor={{ true: C.primary, false: C.border }}
                  thumbColor={item.presente ? C.primaryDark : '#ccc'}
                />
                <Text style={[styles.presTag, { color: item.presente ? C.greenText : C.redText }]}>
                  {item.presente ? 'Presente' : 'Ausente'}
                </Text>
              </View>
            </View>

            {item.presente && (
              <View style={styles.cardBody}>
                <View style={styles.horasRow}>
                  <Text style={styles.label}>Horas trabalhadas</Text>
                  <TextInput
                    style={styles.horasInput}
                    value={String(item.horas_trabalhadas)}
                    onChangeText={v => update(index, { horas_trabalhadas: parseFloat(v) || 0 })}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            )}

            <TextInput
              style={styles.obs}
              value={item.observacao}
              onChangeText={v => update(index, { observacao: v })}
              placeholder="Observação (opcional)"
              placeholderTextColor={C.textMuted}
              multiline
            />
          </View>
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />

      <View style={styles.footer}>
        <Text style={styles.resumo}>{rows.filter(r => r.presente).length}/{rows.length} presentes</Text>
        <TouchableOpacity style={styles.btn} onPress={handleSalvar} disabled={saving} activeOpacity={0.85}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Salvar Mão de Obra</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card:      { backgroundColor: C.bgCard, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border },
  cardHeader:{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  nome:      { fontSize: 15, fontWeight: '700', color: C.text },
  funcao:    { fontSize: 11, color: C.textSub, marginTop: 2 },
  presTag:   { fontSize: 10, fontWeight: '700', marginTop: 2 },
  cardBody:  { marginBottom: 8 },
  horasRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label:     { fontSize: 13, color: C.textSub },
  horasInput:{ borderWidth: 1.5, borderColor: C.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, width: 70, textAlign: 'center', fontSize: 15, fontWeight: '700', color: C.text, backgroundColor: C.bgMuted },
  obs:       { borderWidth: 1, borderColor: C.borderCard, borderRadius: 8, padding: 8, fontSize: 12, color: C.text, backgroundColor: C.bgMuted, minHeight: 36 },
  footer:    { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.border, padding: 14, paddingBottom: Platform.OS === 'ios' ? 30 : 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  resumo:    { fontSize: 13, fontWeight: '600', color: C.textSub },
  btn:       { flex: 1, backgroundColor: C.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  btnText:   { color: '#fff', fontWeight: '700', fontSize: 15 },
})
