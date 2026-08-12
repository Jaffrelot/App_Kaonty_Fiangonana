import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ToastAndroid,
  Platform,
  ActivityIndicator
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import db from "../database";
import CustomAppBar from "../Component/CustomAppBar";
import { Dropdown } from "react-native-element-dropdown";
import { Ionicons } from "@expo/vector-icons";

import { ThemeContext } from "../ThemeContext";


// Données ny Karazany rehetra amin'ilay S-24

const dataKarazany = [
  { label: "Fanomezana", value: "Fanomezana" },
  { label: "Vola Naloa", value: "Vola Naloa" },
  {
    label: "Boaty Fitehirizam-bola",
    value: "Boaty Fitehirizam-bola",
  },
  {
    label: "Vola Nomena Mialoha",
    value: "Vola Nomena Mialoha",
  },
];

class Kaonty extends React.Component {
  static contextType = ThemeContext;

  state = {

    // Loading amin'ny voalohany
    loading: false,
    // Declaration anah daty
    daty: new Date(),
    show: false,

    Karazany: "",

    // FANOMEZANA
    Vola_asaManeraTany: "",
    Vola_fiango: "",

    // HAFA
    Antony: "",
    Montant: "",

    // MPAKIRAKIRA
    listeMpikirakira: [],
    Mpanoratra: null,
    Mpanamarina: null,
  };

  componentDidMount() {
    this.loadMpikirakira();

    this.unsubscribe = this.props.navigation.addListener(
      "focus",
      () => {
        this.loadMpikirakira();
      }
    );
  }

  componentWillUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  // =====================================================
  // MPIKIRAKIRA
  // =====================================================

  loadMpikirakira = () => {
    try {
      const result = db.getAllSync(`
        SELECT *
        FROM mpikirakira
        ORDER BY anarana ASC
      `);

      const liste = result.map((item) => ({
        label: item.anarana,
        value: item.id_mpikirakira,
      }));

      this.setState({
        listeMpikirakira: liste,
      });
    } catch (error) {
      Alert.alert(
        "Erreur",
        "Tsy afaka nalaina ny lisitry ny mpikirakira."
      );
    }
  };

  // =====================================================
  // FITAHIRIZANA AN'ILAY KAONTY NAMPIDIRINA
  // =====================================================

  saveData = () => {
    const {
      daty,
      Karazany,
      Vola_asaManeraTany,
      Vola_fiango,
      Antony,
      Montant,
      Mpanoratra,
      Mpanamarina,
    } = this.state;

    // -----------------------------------------------
    // VALIDATION GENERALE
    // -----------------------------------------------

    if (!Karazany) {
      Alert.alert(
        "Kazy banga",
        "Safidio ny karazany."
      );
      return;
    }

    if (!Mpanoratra) {
      Alert.alert(
        "Kazy banga",
        "Safidio ny mpameno azy."
      );
      return;
    }

    if (!Mpanamarina) {
      Alert.alert(
        "Kazy banga",
        "Safidio ny mpanamarina azy."
      );
      return;
    }

    if (Mpanoratra === Mpanamarina) {
      Alert.alert(
        "Misy fitoviana",
        "Tokony olona samy hafa ny mpameno sy mpanamarina!"
      );
      return;
    }

    const dateString = daty
      .toISOString()
      .split("T")[0];

      this.setState({
        loading: true,
      });


      setTimeout(()=>{
        
    try {
      // =================================================
      // FANOMEZANA = 2 INSERTS
      // =================================================

      if (Karazany === "Fanomezana") {
        if (
          Vola_asaManeraTany === "" ||
          Vola_fiango === ""
        ) {
          Alert.alert(
            "Kazy banga",
            "Fenoy ny vola rehetra."
          );
          return;
        }

        const asa = parseFloat(
          Vola_asaManeraTany
        );

        const fiango = parseFloat(
          Vola_fiango
        );

        if (isNaN(asa) || isNaN(fiango)) {
          Alert.alert(
            "Vola tsy mety",
            "Ampidiro amin'ny endrika isa ny vola."
          );
          return;
        }

        if (asa < 0 || fiango < 0) {
          Alert.alert(
            "Vola tsy mety",
            "Tsy afaka ho négatif ny vola."
          );
          return;
        }

        // ASA MANERAN-TANY

        db.runSync(
          `INSERT INTO kaonty
          (
            Daty,
            Karazany,
            Antony,
            Montant,
            Mpameno,
            Mpanamarina
          )
          VALUES (?, ?, ?, ?, ?, ?)`,
          [
            dateString,
            Karazany,
            "Asa maneran-tany",
            asa,
            Mpanoratra,
            Mpanamarina,
          ]
        );

        // FANDANIAN'NY FIANGONANA

        db.runSync(
          `INSERT INTO kaonty
          (
            Daty,
            Karazany,
            Antony,
            Montant,
            Mpameno,
            Mpanamarina
          )
          VALUES (?, ?, ?, ?, ?, ?)`,
          [
            dateString,
            Karazany,
            "Fandanian'ny fiangonana",
            fiango,
            Mpanoratra,
            Mpanamarina,
          ]
        );
      }

      // =================================================
      // HAFA = 1 INSERT
      // =================================================

      else {
        if (!Antony.trim() || !Montant) {
          Alert.alert(
            "Kazy banga",
            "Fenoy ny antony sy ny vola."
          );
          return;
        }

        const montantNumber =
          parseFloat(Montant);

        if (
          isNaN(montantNumber) ||
          montantNumber <= 0
        ) {
          Alert.alert(
            "Vola tsy mety",
            "Ampidiro ny vola marina."
          );
          return;
        }

        // ---------------------------------------------
        // TOTAL FANOMEZANA
        // ---------------------------------------------

        const totalFanomezana =
          db.getFirstSync(`
            SELECT IFNULL(SUM(Montant), 0) AS total
            FROM kaonty
            WHERE Karazany = 'Fanomezana'
          `).total;

        // ---------------------------------------------
        // TOTAL VOLA NIVOAKA
        // ---------------------------------------------

        const totalVolaNaloa =
          db.getFirstSync(`
            SELECT IFNULL(SUM(Montant), 0) AS total
            FROM kaonty
            WHERE Karazany <> 'Fanomezana'
          `).total;

        const solde =
          Number(totalFanomezana) -
          Number(totalVolaNaloa);

        // ---------------------------------------------
        // CHECK SOLDE
        // ---------------------------------------------

        if (montantNumber > solde) {
          Alert.alert(
            "Vola tsy ampy",
            `Ny vola azo ampiasaina dia ${solde.toLocaleString()} Ar ihany.`
          );
          return;
        }

        // ---------------------------------------------
        // INSERT
        // ---------------------------------------------

        db.runSync(
          `INSERT INTO kaonty
          (
            Daty,
            Karazany,
            Antony,
            Montant,
            Mpameno,
            Mpanamarina
          )
          VALUES (?, ?, ?, ?, ?, ?)`,
          [
            dateString,
            Karazany,
            Antony.trim(),
            montantNumber,
            Mpanoratra,
            Mpanamarina,
          ]
        );
      }

      // =================================================
      // SUCCESS
      // =================================================

      if (Platform.OS === "android") {
        ToastAndroid.show(
          "Voatahiry 👍",
          ToastAndroid.SHORT
        );
      } else {
        Alert.alert(
          "Vita",
          "Voatahiry tsara."
        );
      }

      // =================================================
      // RESET
      // =================================================

      this.setState({
        daty: new Date(),
        Karazany: "",
        Vola_asaManeraTany: "",
        Vola_fiango: "",
        Antony: "",
        Montant: "",
        Mpanoratra: null,
        Mpanamarina: null,
      });
    } catch (e) {
      Alert.alert(
        "Erreur",
        e.message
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
      },1000)




  };

  // =====================================================
  // RENDER
  // =====================================================

  render() {
    const theme = this.context;

    /*
      Miankina amin'ny fomba nanamboarana ny ThemeContext,
      mety ho:
        theme.darkMode
        theme.isDark
        theme.colors

      Eto dia raisintsika fa ThemeContext-nao dia manome
      darkMode sy colors.
    */

    const darkMode =
      theme?.darkMode ?? false;

    const C = darkMode
      ? {
          background: "#101719",
          card: "#182225",
          input: "#202D30",
          text: "#F1F5F6",
          secondary: "#AABBC0",
          placeholder: "#819499",
          border: "#34474B",
          primary: "#19B8BF",
          primaryDark: "#0F9DA4",
          iconBg: "#173B3E",
          white: "#FFFFFF",
        }
      : {
          background: "#F5F8FA",
          card: "#FFFFFF",
          input: "#FFFFFF",
          text: "#263238",
          secondary: "#607D8B",
          placeholder: "#90A4AE",
          border: "#D9E5E8",
          primary: "#0F9DA4",
          primaryDark: "#087F86",
          iconBg: "#E8F6F7",
          white: "#FFFFFF",
        };

    return (
      <View
        style={[
          styles.screen,
          {
            backgroundColor:
              C.background,
          },
        ]}
      >
        {/* =================================================
            CUSTOM APP BAR
            Ny Dark/Light Button dia ETO ihany.
        ================================================= */}

        <CustomAppBar
          title="Kaonty"
          navigation={this.props.navigation}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            styles.container
          }
          keyboardShouldPersistTaps="handled"
        >
          {/* =================================================
              HERO
          ================================================= */}

          <View
            style={[
              styles.heroCard,
              {
                backgroundColor:
                  C.primaryDark,
              },
            ]}
          >
            <View
              style={[
                styles.heroIcon,
                {
                  backgroundColor:
                    C.iconBg,
                },
              ]}
            >
              <Text
                style={[
                  styles.heroIconText,
                  {
                    color: C.primary,
                  },
                ]}
              >
                S-24
              </Text>
            </View>

            <Text
              style={styles.heroTitle}
            >
              Hanampy Rakitra
            </Text>

            <Text
              style={
                styles.heroSubtitle
              }
            >
              Ampidiro eto ny mombamomba
              ny vola miditra na vola
              mivoaka.
            </Text>
          </View>

          {/* =================================================
              INFORMATIONS GENERALES
          ================================================= */}

          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor:
                  C.card,
              },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                {
                  color: C.text,
                },
              ]}
            >
              Mombamomba ny rakitra
            </Text>

            {/* DATY */}

            <Text
              style={[
                styles.label,
                {
                  color: C.secondary,
                },
              ]}
            >
              Daty
            </Text>

            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.inputContainer,
                {
                  backgroundColor:
                    C.input,
                  borderColor:
                    C.border,
                },
              ]}
              onPress={() =>
                this.setState({
                  show: true,
                })
              }
            >
              <Ionicons
                name="calendar-outline"
                size={22}
                color={C.primary}
              />

              <Text
                style={[
                  styles.dateText,
                  {
                    color: C.text,
                  },
                ]}
              >
                {this.state.daty.toLocaleDateString()}
              </Text>

              <Ionicons
                name="chevron-down-outline"
                size={18}
                color={
                  C.placeholder
                }
              />
            </TouchableOpacity>

            {this.state.show && (
              <DateTimePicker
                value={
                  this.state.daty
                }
                mode="date"
                display={
                  Platform.OS === "ios"
                    ? "spinner"
                    : "default"
                }
                onChange={(e, d) =>
                  this.setState({
                    show: false,
                    daty:
                      d ||
                      this.state.daty,
                  })
                }
              />
            )}

            {/* KARAZANY */}

            <Text
              style={[
                styles.label,
                {
                  color:
                    C.secondary,
                },
              ]}
            >
              Karazany
            </Text>

            <View
              style={[
                styles.dropdownContainer,
                {
                  backgroundColor:
                    C.input,
                  borderColor:
                    C.border,
                },
              ]}
            >
              <Ionicons
                name="layers-outline"
                size={22}
                color={C.primary}
                style={
                  styles.dropdownIcon
                }
              />

              <Dropdown
                style={
                  styles.dropdown
                }
                data={dataKarazany}
                labelField="label"
                valueField="value"
                value={
                  this.state
                    .Karazany
                }
                placeholder="Safidio ny karazany"
                placeholderStyle={{
                  color:
                    C.placeholder,
                }}
                selectedTextStyle={{
                  color: C.text,
                  fontSize: 15,
                }}
                itemTextStyle={{
                  color: C.text,
                  fontSize: 14,
                }}
                containerStyle={{
                  backgroundColor:
                    C.card,
                  borderColor:
                    C.border,
                }}
                activeColor={
                  darkMode
                    ? "#26383C"
                    : "#E8F6F7"
                }
                onChange={(item) =>
                  this.setState({
                    Karazany:
                      item.value,
                  })
                }
              />
            </View>
          </View>

          {/* =================================================
              INFORMATIONS FINANCIERES
          ================================================= */}

          {this.state.Karazany !==
            "" && (
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor:
                    C.card,
                },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    color: C.text,
                  },
                ]}
              >
                Mombamomba ny vola
              </Text>

              {/* =============================================
                  FANOMEZANA
              ============================================= */}

              {this.state.Karazany ===
              "Fanomezana" ? (
                <>
                  {/* ASA MANERAN-TANY */}

                  <Text
                    style={[
                      styles.label,
                      {
                        color:
                          C.secondary,
                      },
                    ]}
                  >
                    Asa maneran-tany
                  </Text>

                  <View
                    style={[
                      styles.inputContainer,
                      {
                        backgroundColor:
                          C.input,
                        borderColor:
                          C.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="globe-outline"
                      size={22}
                      color={C.primary}
                    />

                    <TextInput
                      style={[
                        styles.input,
                        {
                          color:
                            C.text,
                        },
                      ]}
                      keyboardType="numeric"
                      placeholder="Ampidiro ny vola"
                      placeholderTextColor={
                        C.placeholder
                      }
                      value={
                        this.state
                          .Vola_asaManeraTany
                      }
                      onChangeText={(t) =>
                        this.setState({
                          Vola_asaManeraTany:
                            t,
                        })
                      }
                    />

                    <Text
                      style={[
                        styles.currency,
                        {
                          color:
                            C.secondary,
                        },
                      ]}
                    >
                      Ar
                    </Text>
                  </View>

                  {/* FANDANIAN'NY FIANGONANA */}

                  <Text
                    style={[
                      styles.label,
                      {
                        color:
                          C.secondary,
                      },
                    ]}
                  >
                    Fandanian'ny
                    fiangonana
                  </Text>

                  <View
                    style={[
                      styles.inputContainer,
                      {
                        backgroundColor:
                          C.input,
                        borderColor:
                          C.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="business-outline"
                      size={22}
                      color={C.primary}
                    />

                    <TextInput
                      style={[
                        styles.input,
                        {
                          color:
                            C.text,
                        },
                      ]}
                      keyboardType="numeric"
                      placeholder="Ampidiro ny vola"
                      placeholderTextColor={
                        C.placeholder
                      }
                      value={
                        this.state
                          .Vola_fiango
                      }
                      onChangeText={(t) =>
                        this.setState({
                          Vola_fiango:
                            t,
                        })
                      }
                    />

                    <Text
                      style={[
                        styles.currency,
                        {
                          color:
                            C.secondary,
                        },
                      ]}
                    >
                      Ar
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  {/* ANTONY */}

                  <Text
                    style={[
                      styles.label,
                      {
                        color:
                          C.secondary,
                      },
                    ]}
                  >
                    Antony
                  </Text>

                  <View
                    style={[
                      styles.inputContainer,
                      {
                        backgroundColor:
                          C.input,
                        borderColor:
                          C.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="document-text-outline"
                      size={22}
                      color={C.primary}
                    />

                    <TextInput
                      style={[
                        styles.input,
                        {
                          color:
                            C.text,
                        },
                      ]}
                      placeholder="Soraty ny antony"
                      placeholderTextColor={
                        C.placeholder
                      }
                      value={
                        this.state
                          .Antony
                      }
                      onChangeText={(t) =>
                        this.setState({
                          Antony: t,
                        })
                      }
                    />
                  </View>

                  {/* MONTANT */}

                  <Text
                    style={[
                      styles.label,
                      {
                        color:
                          C.secondary,
                      },
                    ]}
                  >
                    Montant
                  </Text>

                  <View
                    style={[
                      styles.inputContainer,
                      {
                        backgroundColor:
                          C.input,
                        borderColor:
                          C.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="cash-outline"
                      size={22}
                      color={C.primary}
                    />

                    <TextInput
                      style={[
                        styles.input,
                        {
                          color:
                            C.text,
                        },
                      ]}
                      keyboardType="numeric"
                      placeholder="Ampidiro ny vola"
                      placeholderTextColor={
                        C.placeholder
                      }
                      value={
                        this.state
                          .Montant
                      }
                      onChangeText={(t) =>
                        this.setState({
                          Montant: t,
                        })
                      }
                    />

                    <Text
                      style={[
                        styles.currency,
                        {
                          color:
                            C.secondary,
                        },
                      ]}
                    >
                      Ar
                    </Text>
                  </View>
                </>
              )}
            </View>
          )}

          {/* =================================================
              FANAMARINANA
          ================================================= */}

          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor:
                  C.card,
              },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                {
                  color: C.text,
                },
              ]}
            >
              Fanamarinana
            </Text>

            {/* MPAMENO */}

            <Text
              style={[
                styles.label,
                {
                  color:
                    C.secondary,
                },
              ]}
            >
              Nameno ny S-24
            </Text>

            <View
              style={[
                styles.dropdownContainer,
                {
                  backgroundColor:
                    C.input,
                  borderColor:
                    C.border,
                },
              ]}
            >
              <Ionicons
                name="person-outline"
                size={22}
                color={C.primary}
                style={
                  styles.dropdownIcon
                }
              />

              <Dropdown
                style={
                  styles.dropdown
                }
                data={
                  this.state
                    .listeMpikirakira
                }
                labelField="label"
                valueField="value"
                value={
                  this.state
                    .Mpanoratra
                }
                placeholder="Safidio ny mpameno"
                placeholderStyle={{
                  color:
                    C.placeholder,
                }}
                selectedTextStyle={{
                  color: C.text,
                  fontSize: 15,
                }}
                itemTextStyle={{
                  color: C.text,
                  fontSize: 14,
                }}
                containerStyle={{
                  backgroundColor:
                    C.card,
                  borderColor:
                    C.border,
                }}
                activeColor={
                  darkMode
                    ? "#26383C"
                    : "#E8F6F7"
                }
                onChange={(item) =>
                  this.setState({
                    Mpanoratra:
                      item.value,
                  })
                }
              />
            </View>

            {/* MPANAMARINA */}

            <Text
              style={[
                styles.label,
                {
                  color:
                    C.secondary,
                },
              ]}
            >
              Mpanamarina ny S-24
            </Text>

            <View
              style={[
                styles.dropdownContainer,
                {
                  backgroundColor:
                    C.input,
                  borderColor:
                    C.border,
                },
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color={C.primary}
                style={
                  styles.dropdownIcon
                }
              />

              <Dropdown
                style={
                  styles.dropdown
                }
                data={
                  this.state
                    .listeMpikirakira
                }
                labelField="label"
                valueField="value"
                value={
                  this.state
                    .Mpanamarina
                }
                placeholder="Safidio ny mpanamarina"
                placeholderStyle={{
                  color:
                    C.placeholder,
                }}
                selectedTextStyle={{
                  color: C.text,
                  fontSize: 15,
                }}
                itemTextStyle={{
                  color: C.text,
                  fontSize: 14,
                }}
                containerStyle={{
                  backgroundColor:
                    C.card,
                  borderColor:
                    C.border,
                }}
                activeColor={
                  darkMode
                    ? "#26383C"
                    : "#E8F6F7"
                }
                onChange={(item) =>
                  this.setState({
                    Mpanamarina:
                      item.value,
                  })
                }
              />
            </View>

            {/* SAVE */}

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.button,this.state.loading && styles.buttonLoading,
                {
                  backgroundColor:
                    C.primary,
                },
              ]}
              disabled={this.state.loading}
              onPress={
                this.saveData
              }
            >



{this.state.loading? (

/* ======================================
   LOADING
====================================== */

<>

  <ActivityIndicator

    size="small"

    color="#FFFFFF"

  />


  <Text style={styles.buttonText}>

    Angonina...

  </Text>

</>

) : (

/* ======================================
   NORMAL
====================================== */

<>

              <Ionicons
                name="save-outline"
                size={21}
                color="#FFFFFF"
              />

              <Text
                style={
                  styles.buttonText
                }
              >
                Angonina
              </Text>


</>

)}







            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }
}

export default Kaonty;

// =====================================================
// ATO DAHOLO NY STYLE AN'ILAY PEJY KAONTY
// =====================================================

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  container: {
    padding: 16,
    paddingBottom: 130,
  },

  // ===================================================
  // HERO
  // ===================================================

  heroCard: {
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    marginBottom: 18,

    elevation: 5,

    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,

    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  heroIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,

    justifyContent: "center",
    alignItems: "center",

    marginBottom: 14,
  },

  heroIconText: {
    fontSize: 20,
    fontWeight: "800",
  },

  heroTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
  },

  heroSubtitle: {
    marginTop: 8,
    fontSize: 14,
    color: "#E8FFFF",
    textAlign: "center",
    lineHeight: 21,
  },

  // ===================================================
  // CARD
  // ===================================================

  sectionCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,

    elevation: 2,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,

    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 16,
  },

  // ===================================================
  // LABEL
  // ===================================================

  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 7,
    marginTop: 10,
  },

  // ===================================================
  // INPUT
  // ===================================================

  inputContainer: {
    minHeight: 54,

    flexDirection: "row",
    alignItems: "center",

    borderWidth: 1,
    borderRadius: 13,

    paddingHorizontal: 14,

    marginBottom: 5,
  },

  input: {
    flex: 1,

    marginLeft: 10,

    fontSize: 15,

    minHeight: 50,
  },

  dateText: {
    flex: 1,

    marginLeft: 10,

    fontSize: 15,
  },

  currency: {
    fontSize: 14,
    fontWeight: "800",
    marginLeft: 8,
  },

  // ===================================================
  // DROPDOWN
  // ===================================================

  dropdownContainer: {
    minHeight: 54,

    flexDirection: "row",
    alignItems: "center",

    borderWidth: 1,
    borderRadius: 13,

    paddingHorizontal: 13,

    marginBottom: 5,
  },

  dropdownIcon: {
    marginRight: 9,
  },

  dropdown: {
    flex: 1,
    height: 52,
  },

  // ===================================================
  // BUTTON
  // ===================================================

  button: {
    height: 54,

    borderRadius: 15,

    justifyContent: "center",
    alignItems: "center",

    marginTop: 20,

    flexDirection: "row",

    gap: 8,

    elevation: 4,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  buttonLoading: {

    opacity: 0.85,

  },
});