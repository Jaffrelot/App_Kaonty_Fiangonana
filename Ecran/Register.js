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

import * as Crypto from "expo-crypto";

import db from "../database";

import { Ionicons } from "@expo/vector-icons";

import { UserContext } from "../UserContext";


export default class Register extends React.Component {

  static contextType = UserContext;


  state = {

    anarana: "",

    andraikitra: "",

    username: "",

    password: "",

    confirmPassword: "",

    showPassword: false,

    showConfirm: false,

    loading: false,

  };


  // =====================================================
  // REGISTER
  // =====================================================

  register = async () => {

    const {
      anarana,
      andraikitra,
      username,
      password,
      confirmPassword,
      loading,
    } = this.state;


    // Tsy avela hanao inscription indroa
    if (loading) {
      return;
    }


    // ===================================================
    // VERIFICATION CHAMPS VIDES
    // ===================================================

    if (
      anarana.trim() === "" ||
      username.trim() === "" ||
      password.trim() === "" ||
      confirmPassword.trim() === ""
    ) {

      Alert.alert(
        "Tsy ampy",
        "Fenoy daholo ny kazy"
      );

      return;
    }


    // ===================================================
    // VERIFICATION PASSWORD
    // ===================================================

    if (
      password !== confirmPassword
    ) {

      Alert.alert(
        "Hamarino tsara",
        "Misy tsy fitoviana ilay tenimiafina roa!"
      );

      return;
    }


    // ===================================================
    // SECURITE PASSWORD
    // ===================================================

    if (
      password.length < 6
    ) {

      Alert.alert(
        "Ampio fa tsy ampy",
        "Tenimiafina farafahakeliny enina eo mba hahamafy orina ny fiarovana ny kaontinao"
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
      // VERIFIER USERNAME
      // =================================================

      const existe = db.getFirstSync(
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
      // USERNAME DEJA EXISTANT
      // =================================================

      if (existe) {

        Alert.alert(
          "Efa misy",
          "Efa misy io anaran'ny mpampiasa io fa mampidira hafa"
        );

        return;
      }


      // =================================================
      // HASHAGE PASSWORD
      // =================================================

      const passwordHash =
        await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          password
        );


      // =================================================
      // INSERTION DATABASE
      // =================================================

      db.runSync(
        `
        INSERT INTO mpikirakira
        (
          anarana,
          andraikitra,
          username,
          password
        )
        VALUES
        (?,?,?,?)
        `,
        [
          anarana.trim(),
          andraikitra.trim(),
          username.trim(),
          passwordHash
        ]
      );


      // =================================================
      // ACTUALISATION DES DEMANDES
      // =================================================

      await this.context.chargerDemande();


      // =================================================
      // SUCCES
      // =================================================

      Alert.alert(

        "Mety",

        "Vita soa aman-tsara ny famoronana kaonty",

        [
          {
            text: "OK",

            onPress: () =>
              this.props.navigation.navigate(
                "Login"
              ),
          },
        ]

      );

    }

    catch (e) {

      Alert.alert(
        "Misy diso",
        "Tsy afaka mamorona kaonty ianao"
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
      anarana,
      andraikitra,
      username,
      password,
      confirmPassword,
      showPassword,
      showConfirm,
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

              Hamorona Kaonty

            </Text>


            <Text style={styles.subtitle}>

              Fenoy ireto fampahalalana ireto
              mba hamoronana kaonty

            </Text>


            {/* ==========================================
                ANARANA
            ========================================== */}

            <View style={styles.inputContainer}>

              <Ionicons

                name="person-outline"

                size={21}

                color={COLORS.primary}

              />


              <TextInput

                style={styles.input}

                placeholder="Anarana"

                placeholderTextColor={
                  COLORS.placeholder
                }

                value={anarana}

                autoCapitalize="words"

                autoCorrect={false}

                editable={!loading}

                onChangeText={(text) =>
                  this.setState({
                    anarana: text.trimEnd(),
                  })
                }

              />

            </View>


            {/* ==========================================
                ANDRAIKITRA
            ========================================== */}

            <View style={styles.inputContainer}>

              <Ionicons

                name="briefcase-outline"

                size={21}

                color={COLORS.primary}

              />


              <TextInput

                style={styles.input}

                placeholder="Andraikitra"

                placeholderTextColor={
                  COLORS.placeholder
                }

                value={andraikitra}

                autoCapitalize="words"

                autoCorrect={false}

                editable={!loading}

                onChangeText={(text) =>
                  this.setState({
                    andraikitra: text.trimEnd(),
                  })
                }

              />

            </View>


            {/* ==========================================
                USERNAME
            ========================================== */}

            <View style={styles.inputContainer}>

              <Ionicons

                name="person-circle-outline"

                size={21}

                color={COLORS.primary}

              />


              <TextInput

                style={styles.input}

                placeholder="Anaran'ny mpampiasa"

                placeholderTextColor={
                  COLORS.placeholder
                }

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

                style={styles.input}

                placeholder="Tenimiafina"

                placeholderTextColor={
                  COLORS.placeholder
                }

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
                CONFIRM PASSWORD
            ========================================== */}

            <View style={styles.inputContainer}>

              <Ionicons

                name="shield-checkmark-outline"

                size={21}

                color={COLORS.primary}

              />


              <TextInput

                style={styles.input}

                placeholder="Avereno ny Tenimiafina"

                placeholderTextColor={
                  COLORS.placeholder
                }

                secureTextEntry={
                  !showConfirm
                }

                value={confirmPassword}

                autoCapitalize="none"

                autoCorrect={false}

                editable={!loading}

                onChangeText={(text) =>
                  this.setState({
                    confirmPassword: text,
                  })
                }

              />


              <TouchableOpacity

                style={styles.eyeButton}

                activeOpacity={0.7}

                disabled={loading}

                onPress={() =>
                  this.setState({
                    showConfirm:
                      !showConfirm,
                  })
                }

              >

                <Ionicons

                  name={
                    showConfirm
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
                REGISTER BUTTON
            ========================================== */}

            <TouchableOpacity

              style={[
                styles.button,

                loading &&
                  styles.buttonLoading,
              ]}

              activeOpacity={0.85}

              disabled={loading}

              onPress={this.register}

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

                    Hamorona...

                  </Text>

                </>

              ) : (

                /* ======================================
                   NORMAL
                ====================================== */

                <>

                  <Text style={styles.buttonText}>

                    Hamorona Kaonty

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


              <View style={styles.dividerRow}>

                <View style={styles.divider} />


                <Text style={styles.dividerText}>

                  na

                </Text>


                <View style={styles.divider} />

              </View>


              <Text style={styles.noAccountText}>

                Efa manana Kaonty?

              </Text>


              <TouchableOpacity

                activeOpacity={0.7}

                onPress={() =>
                  this.props.navigation.navigate(
                    "Login"
                  )
                }

              >

                <Text style={styles.loginText}>

                  Hiditra amin'ny kaonty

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
// ATO DAHOLO NY STYLE AN'ILAY PEJY FAMORONANA KAONTY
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

    paddingVertical: 28,

  },


  // ===================================================
  // LOGO
  // ===================================================

  logoContainer: {

    alignItems: "center",

    marginBottom: 14,

  },


  logo: {

    width: 90,

    height: 90,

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

    marginBottom: 6,

  },


  subtitle: {

    fontSize: 14,

    lineHeight: 20,

    fontWeight: "400",

    textAlign: "center",

    color: COLORS.secondaryText,

    marginBottom: 24,

  },


  // ===================================================
  // INPUT
  // ===================================================

  inputContainer: {

    height: 54,

    flexDirection: "row",

    alignItems: "center",

    backgroundColor:
      COLORS.white,

    borderWidth: 1,

    borderColor:
      COLORS.border,

    borderRadius: 12,

    paddingHorizontal: 14,

    marginBottom: 12,

  },


  input: {

    flex: 1,

    height: "100%",

    marginLeft: 10,

    fontSize: 16,

    color: COLORS.text,

  },


  // ===================================================
  // EYE BUTTON
  // ===================================================

  eyeButton: {

    width: 42,

    height: 46,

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

    marginTop: 24,

    alignItems: "center",

  },


  dividerRow: {

    width: "100%",

    flexDirection: "row",

    alignItems: "center",

    marginBottom: 16,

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


  loginText: {

    fontSize: 16,

    color: COLORS.primary,

    fontWeight: "700",

    letterSpacing: 0.2,

  },

});