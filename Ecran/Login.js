import React from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { UserContext } from "../UserContext";
import db from "../database";
import * as Crypto from "expo-crypto";
import { Ionicons } from "@expo/vector-icons";


export default class Login extends React.Component {

  static contextType = UserContext;


  state = {

    username: "",

    password: "",

    showPassword: false,

    loading: false,

  };


  // =====================================================
  // LOGIN
  // =====================================================

  login = async () => {

    const {
      username,
      password,
      loading,
    } = this.state;


    // ===================================================
    // VERIFICATION DES CHAMPS
    // ===================================================

    if (
      username.trim() === "" ||
      password.trim() === ""
    ) {
      

      Alert.alert(
        "Misy kazy tsy feno",
        "Fenoy daholo ny kazy"
      );

      return;
    }


    // ===================================================
    // START LOADING
    // ===================================================

    this.setState({
      loading: true,
    });


    try {

      // =================================================
      // RECHERCHE UTILISATEUR
      // =================================================

      const resultat = db.getFirstSync(
        `
        SELECT *
        FROM mpikirakira
        WHERE username = ?
        `,
        [
          username.trim()
        ]
      );


      // =================================================
      // UTILISATEUR NON TROUVE
      // =================================================

      if (!resultat) {

        Alert.alert(
          "Fahadisoana",
          "Anaran'ny mpampiasa tsy hita"
        );

        return;
      }


      // =================================================
      // HASH PASSWORD
      // =================================================

      const passwordHash =
        await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          password
        );


      // =================================================
      // PASSWORD INCORRECT
      // =================================================

      if (
        passwordHash !== resultat.password
      ) {

        Alert.alert(
          "Fahadisoana",
          "Teny miafina no diso"
        );

        return;
      }


      // =================================================
      // VERIFICATION STATUT
      // =================================================

      if (
        resultat.statut !== "Approuvé"
      ) {

        Alert.alert(
          "Kaonty mbola tsy nekena",
          "Mbola miandry ny faneken'ny administrateur ny kaontinao."
        );

        return;
      }


      // =================================================
      // CONNEXION REUSSIE
      // =================================================

      this.context.loginUser(resultat);


      // =================================================
      // NAVIGATION
      // =================================================

      this.props.navigation.replace("Main");

    }

    catch (e) {

      Alert.alert(
        "Misy olana",
        "Olana avy any amin'ny base de données"
      );

    }

    finally {

      // =================================================
      // STOP LOADING
      // =================================================

      this.setState({
        loading: false,
      });

    }

  };


  // =====================================================
  // RENDER
  // =====================================================

  render() {

    const {
      username,
      password,
      showPassword,
      loading,
    } = this.state;


    return (

      <KeyboardAvoidingView
        style={styles.keyboardContainer}

        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >

        <ScrollView

          contentContainerStyle={
            styles.scrollContainer
          }

          keyboardShouldPersistTaps="handled"

          showsVerticalScrollIndicator={false}
        >


          <View style={styles.container}>


            {/* ==========================================
                LOGO
            ========================================== */}

            <View style={styles.logoContainer}>

              <Image
                source={
                  require("../assets/Logo_kaonty.png")
                }

                style={styles.logo}
              />

            </View>


            {/* ==========================================
                HEADER
            ========================================== */}

            <Text style={styles.titleHeader}>

              Fitantanana Kaonty Fiangonana

            </Text>


            <Text style={styles.subtitle}>

              Midira amin'ny kaontinao mba hanohizana

            </Text>


            {/* ==========================================
                USERNAME
            ========================================== */}

            <View style={styles.inputContainer}>


              <Ionicons

                name="person-outline"

                size={21}

                color={COLORS.primary}

              />


              <TextInput

                placeholder="Anaran'ny mpampiasa"

                placeholderTextColor={
                  COLORS.placeholder
                }

                style={styles.input}

                value={username}

                autoCapitalize="none"

                autoCorrect={false}

                editable={!loading}

                onChangeText={(text) =>
                  this.setState({
                    username: text.trimEnd(),
                  })
                }

              />

            </View>


            {/* ==========================================
                PASSWORD
            ========================================== */}

            <View style={styles.inputContainer}>


              <Ionicons

                name="lock-closed-outline"

                size={21}

                color={COLORS.primary}

              />


              <TextInput

                placeholder="Tenimiafina"

                placeholderTextColor={
                  COLORS.placeholder
                }

                style={styles.input}

                secureTextEntry={
                  !showPassword
                }

                value={password}

                autoCapitalize="none"

                autoCorrect={false}

                editable={!loading}

                onChangeText={(text) =>
                  this.setState({
                    password: text,
                  })
                }

              />


              {/* ========================================
                  SHOW / HIDE PASSWORD
              ======================================== */}

              <TouchableOpacity

                style={styles.eyeButton}

                activeOpacity={0.7}

                disabled={loading}

                onPress={() =>
                  this.setState({
                    showPassword:
                      !showPassword,
                  })
                }

              >

                <Ionicons

                  name={
                    showPassword
                      ? "eye-off-outline"
                      : "eye-outline"
                  }

                  size={22}

                  color={
                    COLORS.secondaryText
                  }

                />

              </TouchableOpacity>


            </View>


            {/* ==========================================
                LOGIN BUTTON
            ========================================== */}

            <TouchableOpacity

              style={[
                styles.button,

                loading &&
                  styles.buttonLoading,
              ]}

              activeOpacity={0.85}

              disabled={loading}

              onPress={this.login}

            >


              {loading ? (

                /* ======================================
                   LOADING
                ====================================== */

                <>

                  <ActivityIndicator

                    size="small"

                    color="#FFFFFF"

                  />


                  <Text style={styles.buttonText}>

                    Hiditra...

                  </Text>

                </>

              ) : (

                /* ======================================
                   NORMAL BUTTON
                ====================================== */

                <>

                  <Text style={styles.buttonText}>

                    Hiditra

                  </Text>


                  <Ionicons

                    name="arrow-forward-outline"

                    size={20}

                    color="#FFFFFF"

                  />

                </>

              )}


            </TouchableOpacity>


            {/* ==========================================
                FOOTER
            ========================================== */}

            <View style={styles.footerSection}>


              {/* ========================================
                  DIVIDER
              ======================================== */}

              <View style={styles.dividerRow}>


                <View style={styles.divider} />


                <Text style={styles.dividerText}>

                  na

                </Text>


                <View style={styles.divider} />


              </View>


              {/* ========================================
                  NO ACCOUNT
              ======================================== */}

              <Text style={styles.noAccountText}>

                Tsy manana Kaonty?

              </Text>


              {/* ========================================
                  REGISTER
              ======================================== */}

              <TouchableOpacity

                activeOpacity={0.7}

                onPress={() =>
                  this.props.navigation.navigate(
                    "Register"
                  )
                }

              >

                <Text style={styles.registerText}>

                  Mamorona Kaonty

                </Text>

              </TouchableOpacity>


            </View>


          </View>

        </ScrollView>

      </KeyboardAvoidingView>

    );

  }

}


// =====================================================
// COLORS
// =====================================================

const COLORS = {

  primary: "#0F9DA4",

  primaryDark: "#087F86",

  background: "#F7FAFC",

  white: "#FFFFFF",

  text: "#263238",

  secondaryText: "#607D8B",

  placeholder: "#90A4AE",

  border: "#D9E5E8",

  divider: "#DDE7EA",

};


// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({


  // ===================================================
  // MAIN
  // ===================================================

  keyboardContainer: {

    flex: 1,

    backgroundColor:
      COLORS.background,

  },


  scrollContainer: {

    flexGrow: 1,

  },


  container: {

    flex: 1,

    justifyContent: "center",

    paddingHorizontal: 24,

    paddingVertical: 30,

  },


  // ===================================================
  // LOGO
  // ===================================================

  logoContainer: {

    alignItems: "center",

    marginBottom: 18,

  },


  logo: {

    width: 105,

    height: 105,

    resizeMode: "contain",

  },


  // ===================================================
  // HEADER
  // ===================================================

  titleHeader: {

    fontSize: 26,

    lineHeight: 32,

    fontWeight: "700",

    textAlign: "center",

    color: COLORS.text,

    marginBottom: 8,

  },


  subtitle: {

    fontSize: 15,

    lineHeight: 21,

    fontWeight: "400",

    textAlign: "center",

    color: COLORS.secondaryText,

    marginBottom: 30,

  },


  // ===================================================
  // INPUT
  // ===================================================

  inputContainer: {

    height: 56,

    flexDirection: "row",

    alignItems: "center",

    backgroundColor:
      COLORS.white,

    borderWidth: 1,

    borderColor:
      COLORS.border,

    borderRadius: 12,

    paddingHorizontal: 14,

    marginBottom: 14,

  },


  input: {

    flex: 1,

    height: "100%",

    marginLeft: 10,

    fontSize: 16,

    color: COLORS.text,

  },


  // ===================================================
  // PASSWORD EYE
  // ===================================================

  eyeButton: {

    width: 42,

    height: 48,

    justifyContent: "center",

    alignItems: "center",

    marginRight: -6,

  },


  // ===================================================
  // BUTTON
  // ===================================================

  button: {

    height: 54,

    flexDirection: "row",

    justifyContent: "center",

    alignItems: "center",

    backgroundColor:
      COLORS.primary,

    borderRadius: 12,

    marginTop: 6,

    gap: 8,

    elevation: 3,

    shadowOpacity: 0.12,

    shadowRadius: 4,

    shadowOffset: {

      width: 0,

      height: 2,

    },

  },


  buttonLoading: {

    opacity: 0.85,

  },


  buttonText: {

    color: COLORS.white,

    fontSize: 16,

    fontWeight: "700",

    letterSpacing: 0.2,

  },


  // ===================================================
  // FOOTER
  // ===================================================

  footerSection: {

    marginTop: 30,

    alignItems: "center",

  },


  dividerRow: {

    width: "100%",

    flexDirection: "row",

    alignItems: "center",

    marginBottom: 20,

  },


  divider: {

    flex: 1,

    height: 1,

    backgroundColor:
      COLORS.divider,

  },


  dividerText: {

    marginHorizontal: 14,

    color: COLORS.placeholder,

    fontSize: 14,

    fontWeight: "600",

  },


  noAccountText: {

    fontSize: 14,

    color: COLORS.secondaryText,

    marginBottom: 6,

  },


  registerText: {

    fontSize: 16,

    color: COLORS.primary,

    fontWeight: "700",

    letterSpacing: 0.2,

  },

});