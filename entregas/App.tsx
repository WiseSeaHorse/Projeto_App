import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { checkSupabaseConnection } from './src/services/supabase';

export default function App() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>(
    'checking',
  );
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    checkSupabaseConnection()
      .then(() => {
        if (active) setStatus('connected');
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setStatus('error');
        setError(
          reason instanceof Error ? reason.message : 'Erro de conexão inesperado.',
        );
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>ENTREGAS</Text>
      <Text style={styles.title}>Conexão do sistema</Text>
      <View style={styles.statusPanel}>
        <View
          style={[
            styles.statusIndicator,
            status === 'connected' && styles.connectedIndicator,
            status === 'error' && styles.errorIndicator,
          ]}
        />
        <View style={styles.statusCopy}>
          <Text style={styles.statusTitle}>
            {status === 'checking'
              ? 'Verificando Supabase'
              : status === 'connected'
                ? 'Supabase conectado'
                : 'Não foi possível conectar'}
          </Text>
          <Text style={styles.statusDetails}>
            {status === 'checking'
              ? 'Consultando o serviço de autenticação.'
              : status === 'connected'
                ? 'O serviço de autenticação respondeu.'
                : error}
          </Text>
        </View>
      </View>
      <Text style={styles.note}>
        Esta verificação testa a conexão. O login será configurado na Fase 1.
      </Text>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f3',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  eyebrow: {
    color: '#53665b',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  title: {
    color: '#19231d',
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 24,
  },
  statusPanel: {
    alignItems: 'flex-start',
    backgroundColor: '#ffffff',
    borderColor: '#dfe5df',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 18,
  },
  statusIndicator: {
    backgroundColor: '#b07b24',
    borderRadius: 6,
    height: 12,
    marginRight: 14,
    marginTop: 4,
    width: 12,
  },
  connectedIndicator: {
    backgroundColor: '#25834f',
  },
  errorIndicator: {
    backgroundColor: '#b9423a',
  },
  statusCopy: {
    flex: 1,
  },
  statusTitle: {
    color: '#19231d',
    fontSize: 17,
    fontWeight: '600',
  },
  statusDetails: {
    color: '#53665b',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
  },
  note: {
    color: '#53665b',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 18,
  },
});
