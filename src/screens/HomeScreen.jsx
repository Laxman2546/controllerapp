import { StyleSheet, Text, View, Image, Button, Pressable } from 'react-native';
import React from 'react';
import powerImg from '../assets/power.png';
import volumeImg from '../assets/volume.png';
const HomeScreen = ({ navigation }) => {
  return (
    <View>
      <View style={styles.buttons}>
        <Pressable onPress={() => navigation.navigate('Volume')}>
          <View style={styles.backGround}>
            <Image source={volumeImg} style={styles.Img} />
            <Text style={styles.buttonText}>Volume</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('Power')}>
          <View style={styles.backGround}>
            <Image source={powerImg} style={styles.Img} />
            <Text style={styles.buttonText}>Power Off</Text>
          </View>
        </Pressable>
      </View>
      <View style={styles.bottomDiv}>
        <Text style={styles.bottomText}>Made with ❤ Lakshman</Text>
      </View>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  buttons: {
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    gap: 12,
  },
  backGround: {
    padding: 20,
    paddingLeft: 25,
    paddingRight: 25,
    margin: 12,
    marginTop: 50,
    marginLeft: 20,
    backgroundColor: '#d7d7d7',
    borderRadius: 25,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  Img: {
    width: 80,
    height: 80,
  },
  buttonText: {
    marginTop: 12,
    fontFamily: 'serif',
    fontWeight: 'medium',
  },
  bottomDiv: {
    display: 'flex',
    alignItems: 'center',
    marginTop: 50,
  },
  bottomText: {
    color: '#fff',
  },
});
