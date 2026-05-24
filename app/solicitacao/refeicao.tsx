import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, Platform,
} from 'react-native'
import { useNavigation } from 'expo-router'
import { supabase } from '../../src/lib/supabase'
import useLiderStore from '../../src/store/useLiderStore'
import { C, todayISO } from '../../src/lib/theme'

const TIPOS = ['Almoço', 'Jantar', 'Café da manhã', 'Lanche']
const LOCAIS = ['Base', 'Campo', 'Frente F07', 'Frente F08']

export default function SolicitarRefeicaoScreen() {
  const nav         = useNavigation()
  const turnoAtivo  = useLiderStore(s => s.turnoAtivo)
  const [tipo,      setTipo]      = useState(TIPOS[0])
  const [local,     setLocal]     = useState(LOCAIS[0])
  const [quantidade,setQuantidade]= useState('')
  const [data,      setData]      = useState(todayISO())
  const [obs,       setObs]       = useState('')
  const [saving,    setSaving]    = useState(false)

  useEffect(() => { nav.setOptions({ title: 'Solicitar Refeição' }) }, [])

  async function handleSolicitar() {
    if (!turnoAtivo) return
    if (!quantidade) { Alert.alert('Atenção', 'Informe a quantidade'); return }
    setSaving(true)
    const { data: user } = await supabase.auth.getUser()
    const workspaceId = useLiderStore.getState().workspaceId

    const { error } = await supabase.from('lider_solicitacoes_insumo').insert({
      turno_id:        turnoAtivo.id,
      workspace_id:    workspaceId,
      tipo_solicitacao:'refeicao',
      descricao:       `${tipo} — ${local}`,
      quantidade:      parseInt(quantidade) || 0,
      unidade:         'porções',
      data_necessaria: data,
      observacao:      obs,
      criado_por:      user.user?.id,
      status:          'pendente',
    })

    if (error) Alert.alert('Erro', error.message)
    else {
      Alert.alert('Solicitação Enviada', 'Refeição solicitada com sucesso!')
      setQuantidade(''); setObs('')
    }
    setSaving(false)
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Section label="Tipo de Refeição">
          <View style={styles.chipRow}>
            {TIPOS.map(t => (
              <TouchableOpacity key={t} style={[styles.chip, tipo === t && styles.chipActive]} onPress={() => setTipo(t)}>
                <Text style={[styles.chipText, tipo === t && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Section>

        <Section label="Local de Entrega">
          <View style={styles.chipRow}>
            {LOCAIS.map(l => (
              <TouchableOpacity key={l} style={[styles.chip, local === l && styles.chipActive]} onPress={() => setLocal(l)}>
                <Text style={[styles.chipText, local === l && styles.chipTextActive]}>{l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Section>

        <Section label="Quantidade (porções)">
          <TextInput style={styles.input} value={quantidade} onChangeText={setQuantidade} keyboardType="numeric" placeholder="Ex: 25" placeholderTextColor={C.textMuted} />
        </Section>

        <Section label="Data">
          <TextInput style={styles.input} value={data} onChangeText={setData} placeholder="AAAA-MM-DD" placeholderTextColor={C.textMuted} />
        </Section>

        <Section label="Observação">
          <TextInput style={[styles.input, { minHeight: 70 }]} value={obs} onChangeText={setObs} multiline placeholder="Alguma instrução especial?" placeholderTextColor={C.textMuted} />
        </Section>

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.btn} onPress={handleSolicitar} disabled={saving} activeOpacity={0.85}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Enviar Solicitação</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color: C.textSub, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>{label}</Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: C.bg },
  chipRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:          { borderWidth: 1.5, borderColor: C.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: C.bgMuted },
  chipActive:    { borderColor: C.primary, backgroundColor: C.greenBg },
  chipText:      { fontSize: 13, fontWeight: '600', color: C.textSub },
  chipTextActive:{ color: C.primaryDark },
  input:         { borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: C.text, backgroundColor: C.bgCard },
  footer:        { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.border, padding: 14, paddingBottom: Platform.OS === 'ios' ? 30 : 14 },
  btn:           { backgroundColor: C.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  btnText:       { color: '#fff', fontWeight: '700', fontSize: 15 },
})
