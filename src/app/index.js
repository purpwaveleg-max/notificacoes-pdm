import { useState, useEffect } from 'react';
import { Text, Pressable, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function Index() {
  const [mensagem, setMensagem] = useState('Nenhuma notificação ainda');

  useEffect(() => {
    // listeners: notificação que chega e toque do usuário nela
    const recebida = Notifications.addNotificationReceivedListener(() => {
      setMensagem('Notificação recebida');
    });
    const toque = Notifications.addNotificationResponseReceivedListener(() => {
      setMensagem('Você tocou na notificação');
    });

    return () => {
      recebida.remove();
      toque.remove();
    };
  }, []);

  async function pedirPermissao() {
    // no android o canal precisa existir antes do pedido de permissão
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('padrao', {
        name: 'Padrão',
        importance: Notifications.AndroidImportance.MAX,
      });
    }

    const resposta = await Notifications.requestPermissionsAsync();
    if (resposta.status === 'granted') {
      setMensagem('Permissão concedida');
    } else {
      setMensagem('Permissão negada');
    }
  }

  function agendar() {
    Notifications.scheduleNotificationAsync({
      content: {
        title: 'Lembrete',
        body: 'Esta é uma notificação local',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        channelId: 'padrao',
      },
    });
    setMensagem('Notificação agendada para daqui a 5 segundos');
  }

  function cancelar() {
    Notifications.cancelAllScheduledNotificationsAsync();
    setMensagem('Notificações canceladas');
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Notificações locais</Text>
      <Text style={styles.mensagem}>{mensagem}</Text>

      <Pressable style={styles.botao} onPress={pedirPermissao}>
        <Text style={styles.texto_botao}>Pedir permissão</Text>
      </Pressable>

      <Pressable style={styles.botao} onPress={agendar}>
        <Text style={styles.texto_botao}>Agendar</Text>
      </Pressable>

      <Pressable style={styles.botao} onPress={cancelar}>
        <Text style={styles.texto_botao}>Cancelar</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  mensagem: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 24,
  },
  botao: {
    width: 220,
    backgroundColor: '#1565c0',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  texto_botao: {
    color: '#ffffff',
    fontSize: 18,
    textAlign: 'center',
  },
});
