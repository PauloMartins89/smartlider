import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Image, KeyboardAvoidingView, Platform,
} from 'react-native'
import { supabase } from '../../src/lib/supabase'
import { C } from '../../src/lib/theme'

export default function LoginScreen() {
  const [email,    setEmail]    = useState('')
  const [senha,    setSenha]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const [erro,     setErro]     = useState('')

  async function handleLogin() {
    if (!email.trim() || !senha.trim()) { setErro('Preencha e-mail e senha'); return }
    setLoading(true); setErro('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) setErro(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos' : error.message)
    setLoading(false)
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View style={styles.inner}>
        {/* Logo */}
        <View style={styles.logoWrap}>
          <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.tagline}>GESTÃO OPERACIONAL • INTELIGENTE</Text>
        </View>

        {/* Card de login */}
        <View style={styles.card}>
          <Text style={styles.title}>Acesso do Líder</Text>
          <Text style={styles.sub}>Entre com suas credenciais SmartPro</Text>

          <View style={styles.field}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="seu@email.com"
              placeholderTextColor={C.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Senha</Text>
            <TextInput
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              placeholder="••••••••"
              placeholderTextColor={C.textMuted}
              secureTextEntry
            />
          </View>

          {!!erro && <Text style={styles.erro}>{erro}</Text>}

          <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Entrar</Text>
            }
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>SmartLíder v1.0.0</Text>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  inner:     { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  logoWrap:  { alignItems: 'center', marginBottom: 32 },
  logo:      { width: 200, height: 60 },
  tagline:   { color: 'rgba(255,255,255,0.45)', fontSize: 10, letterSpacing: 2, marginTop: 8, fontWeight: '600' },
  card:      { backgroundColor: '#fff', borderRadius: 20, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 8 },
  title:     { fontSize: 22, fontWeight: '700', color: C.text, marginBottom: 4 },
  sub:       { fontSize: 13, color: C.textSub, marginBottom: 24 },
  field:     { marginBottom: 16 },
  label:     { fontSize: 12, fontWeight: '600', color: C.textSub, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input:     { borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: C.text, backgroundColor: C.bgMuted },
  erro:      { backgroundColor: C.redBg, borderRadius: 8, padding: 10, marginBottom: 12 },
  erroText:  { color: C.redText, fontSize: 13 },
  btn:       { backgroundColor: C.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  btnText:   { color: '#fff', fontWeight: '700', fontSize: 16 },
  version:   { textAlign: 'center', color: 'rgba(255,255,255,0.25)', fontSize: 11, marginTop: 24 },
})
