
import React from "react";

import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ToastAndroid,
  Modal,
  Text,
  Dimensions,
  Platform,
  ActivityIndicator
} from "react-native";

import { Dropdown } from "react-native-element-dropdown";
import * as FileSystem from "expo-file-system/legacy";
import { Asset } from "expo-asset";

import {
  PDFDocument,
  StandardFonts
} from "pdf-lib";

import { Buffer } from "buffer";
import { Searchbar } from "react-native-paper";
import db from "../database";
import * as Sharing from "expo-sharing";
import { Ionicons } from "@expo/vector-icons";

import {
  TabView,
  TabBar,
} from "react-native-tab-view";

import DateTimePicker from "@react-native-community/datetimepicker";

import CustomAppBar from "../Component/CustomAppBar";

// Raha ThemeContext-nao dia ao amin'ny fichier hafa:
import { ThemeContext } from "../ThemeContext";

// =====================================================
// MOIS
// =====================================================

const moisData = [
  { label: "Janoary", value: "01" },
  { label: "Febroary", value: "02" },
  { label: "Martsa", value: "03" },
  { label: "Aprily", value: "04" },
  { label: "May", value: "05" },
  { label: "Jona", value: "06" },
  { label: "Jolay", value: "07" },
  { label: "Aogositra", value: "08" },
  { label: "Septambra", value: "09" },
  { label: "Oktobra", value: "10" },
  { label: "Novambra", value: "11" },
  { label: "Desambra", value: "12" },
];

// =====================================================
// LIGHT THEME
// =====================================================

const LIGHT = {
  background: "#F5F8FA",
  card: "#FFFFFF",
  surface: "#FFFFFF",
  text: "#263238",
  secondaryText: "#607D8B",
  placeholder: "#90A4AE",
  border: "#D9E5E8",
  divider: "#E4ECEF",

  primary: "#0F9DA4",
  primaryDark: "#087F86",

  blue: "#1976D2",
  danger: "#E53935",

  iconBackground: "#E8F6F7",
  emptyBackground: "#EAF0F2",

  modalOverlay: "rgba(0,0,0,0.45)",
  cancelBackground: "#F1F5F6",
};

// =====================================================
// DARK THEME
// =====================================================

const DARK = {
  background: "#101416",
  card: "#1B2225",
  surface: "#20282B",
  text: "#F5F7F8",
  secondaryText: "#AAB8BD",
  placeholder: "#718087",
  border: "#344247",
  divider: "#303C41",

  primary: "#25B8BE",
  primaryDark: "#0F9DA4",

  blue: "#42A5F5",
  danger: "#EF5350",

  iconBackground: "#18373A",
  emptyBackground: "#253034",

  modalOverlay: "rgba(0,0,0,0.70)",
  cancelBackground: "#293337",
};

// =====================================================
// COMPONENT
// =====================================================

export default class Lisitra extends React.Component {

  static contextType = ThemeContext;

  state = {
    loading: false,
    karazany: "Rehetra",

    index: 0,

    routes: [
      {
        key: "IzyRehetra",
        title: "Izy rehetra",
      },
      {
        key: "fanomezana",
        title: "Fanomezana",
      },
      {
        key: "naloa",
        title: "Vola Naloa",
      },
      {
        key: "fitehirizana",
        title: "Fitehirizam-bola",
      },
      {
        key: "mialoha",
        title: "Vola Nomena Mialoha",
      },
    ],

    liste: [],
    allData: [],

    listeFacture: [],
    allFacture: [],

    mois: "",
    annee: "",
    annees: [],

    modalVisible: false,

    Fikarohana: "",

    lisitraMp: [],

    show: false,

    Daty: new Date(),

    Montant: "",

    id: null,

    Karazany: "",

    Antony: "",

    Mpameno: null,

    Mpanamarina: null,
  };


  // ===================================================
  // THEME
  // ===================================================

  getTheme = () => {
    const context = this.context || {};

    const isDark =
      context.isDark !== undefined
        ? context.isDark
        : context.darkMode !== undefined
          ? context.darkMode
          : false;

    return isDark ? DARK : LIGHT;
  };

  // ===================================================
  // CHANGEMENT TAB
  // ===================================================

  onIndexChange = (index) => {

    const currentRoute =
      this.state.routes[index];

    let karazanyValue = "Rehetra";

    if (
      currentRoute.key === "fanomezana"
    ) {
      karazanyValue = "Fanomezana";
    }

    else if (
      currentRoute.key === "naloa"
    ) {
      karazanyValue = "Vola Naloa";
    }

    else if (
      currentRoute.key === "fitehirizana"
    ) {
      karazanyValue =
        "Boaty Fitehirizam-bola";
    }

    else if (
      currentRoute.key === "mialoha"
    ) {
      karazanyValue =
        "Vola Nomena Mialoha";
    }

    this.setState(
      {
        index,
        karazany: karazanyValue,
        Fikarohana: "",
        mois: "",
        annee: "",
      },
      () => this.loadData()
    );
  };

  // ===================================================
  // MOUNT
  // ===================================================

  componentDidMount() {

    this.loadData();

    this.ListeFacture();

    this.lisitraMpikirakira();

    this.unsubscribe =
      this.props.navigation.addListener(
        "focus",
        () => {

          this.loadData();

          this.ListeFacture();

          this.lisitraMpikirakira();

        }
      );
  }

  // ===================================================
  // UNMOUNT
  // ===================================================

  componentWillUnmount() {

    if (this.unsubscribe) {
      this.unsubscribe();
    }

  }

  // ===================================================
  // LISTE MPAKIRAKIRA
  // ===================================================

  lisitraMpikirakira = () => {

    try {

      const mpikirakira =
        db.getAllSync(
          `
          SELECT
            id_mpikirakira,
            anarana
          FROM mpikirakira
          ORDER BY anarana
          `
        );

      this.setState({

        lisitraMp:
          mpikirakira.map(
            (item) => ({
              label: item.anarana,
              value: item.id_mpikirakira,
            })
          ),

      });

    }

    catch (error) {

      console.log(
        "Erreur mpikirakira:",
        error
      );

    }

  };

  // ===================================================
  // OPEN MODAL
  // ===================================================

  openModal = (item) => {

    this.setState({

      modalVisible: true,

      id: item.id,

      Daty: item.Daty
        ? new Date(item.Daty)
        : new Date(),

      Karazany:
        item.Karazany || "",

      Antony:
        item.Antony || "",

      Montant:
        item.Montant != null
          ? item.Montant.toString()
          : "",

      Mpameno:
        item.MpamenoId ||
        item.Mpameno ||
        null,

      Mpanamarina:
        item.MpanamarinaId ||
        item.Mpanamarina ||
        null,

      show: false,

    });

  };

  // ===================================================
  // MODIFIER
  // ===================================================

  modifier = () => {

    const {
      id,
      Daty,
      Karazany,
      Antony,
      Montant,
      Mpameno,
      Mpanamarina,
    } = this.state;

    if (!id) {
      return;
    }

    if (
      !Montant ||
      Number(Montant) <= 0
    ) {

      Alert.alert(
        "Tsy mety",
        "Ampidiro ny vola."
      );

      return;
    }

    const dateString =
      Daty.toISOString()
        .split("T")[0];

    
        // ===================================================
    // START LOADING
    // ===================================================

    this.setState({
      loading: true,
    });
      setTimeout(()=>{
        try {

          db.runSync(
            `
            UPDATE kaonty
            SET
              Daty=?,
              Karazany=?,
              Antony=?,
              Montant=?,
              Mpameno=?,
              Mpanamarina=?
            WHERE id=?
            `,
            [
              dateString,
              Karazany,
              Antony,
              Number(Montant),
              Mpameno,
              Mpanamarina,
              id,
            ]
          );
    
          this.loadData();
    
          this.setState({
            modalVisible: false,
          });
    
          this.ListeFacture();
    
          ToastAndroid.show(
            "Fanovana voatahiry",
            ToastAndroid.SHORT
          );
    
        }
    
        catch (error) {
    
          console.log(error);
    
          Alert.alert(
            "Misy olana",
            "Tsy afaka nanova ny angona."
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

  // ===================================================
  // FILTER DATE
  // ===================================================






  filterData = () => {

    const {
      mois,
      annee,
      karazany,
    } = this.state;
  
    // Raha mbola tsy voafidy ny volana sy taona
    if (!mois || !annee) {
  
      this.setState({
        liste: this.state.allData,
      });
  
      return;
    }
  
    let result;
  
    // ==========================================
    // REHETRA
    // ==========================================
  
    if (karazany === "Rehetra") {
  
      result = db.getAllSync(
        `
        SELECT
  
          kaonty.id,
          kaonty.Daty,
          kaonty.Karazany,
          kaonty.Antony,
          kaonty.Montant,
  
          mp1.id_mpikirakira
            AS MpamenoId,
  
          mp1.anarana
            AS Mpameno,
  
          mp2.id_mpikirakira
            AS MpanamarinaId,
  
          mp2.anarana
            AS Mpanamarina
  
        FROM kaonty
  
        JOIN mpikirakira mp1
          ON kaonty.Mpameno =
             mp1.id_mpikirakira
  
        JOIN mpikirakira mp2
          ON kaonty.Mpanamarina =
             mp2.id_mpikirakira
  
        WHERE
          strftime('%Y', kaonty.Daty) = ?
  
        AND
          strftime('%m', kaonty.Daty) = ?
  
        ORDER BY
          kaonty.Daty DESC
        `,
        [
          annee,
          mois,
        ]
      );
  
    }
  
    // ==========================================
    // KARAZANY MANOKANA
    // ==========================================
  
    else {
  
      result = db.getAllSync(
        `
        SELECT
  
          kaonty.id,
          kaonty.Daty,
          kaonty.Karazany,
          kaonty.Antony,
          kaonty.Montant,
  
          mp1.id_mpikirakira
            AS MpamenoId,
  
          mp1.anarana
            AS Mpameno,
  
          mp2.id_mpikirakira
            AS MpanamarinaId,
  
          mp2.anarana
            AS Mpanamarina
  
        FROM kaonty
  
        JOIN mpikirakira mp1
          ON kaonty.Mpameno =
             mp1.id_mpikirakira
  
        JOIN mpikirakira mp2
          ON kaonty.Mpanamarina =
             mp2.id_mpikirakira
  
        WHERE
          kaonty.Karazany = ?
  
        AND
          strftime('%Y', kaonty.Daty) = ?
  
        AND
          strftime('%m', kaonty.Daty) = ?
  
        ORDER BY
          kaonty.Daty DESC
        `,
        [
          karazany,
          annee,
          mois,
        ]
      );
  
    }
  
    this.setState({
      liste: result,
    });
  
  };



  // ===================================================
  // LOAD DATA
  // ===================================================

  loadData = () => {

    let result;

    const years =
      db.getAllSync(
        `
        SELECT DISTINCT
          strftime('%Y', Daty)
          as annee

        FROM kaonty

        ORDER BY annee DESC
        `
      );

    const annees =
      years.map(
        (item) => ({
          label: item.annee,
          value: item.annee,
        })
      );

    if (
      this.state.karazany ===
      "Rehetra"
    ) {

      result =
        db.getAllSync(
          `
          SELECT

            kaonty.*,

            mp1.id_mpikirakira
              as MpamenoId,

            mp1.anarana
              as Mpameno,

            mp2.id_mpikirakira
              as MpanamarinaId,

            mp2.anarana
              as Mpanamarina

          FROM kaonty

          JOIN mpikirakira mp1
            ON kaonty.Mpameno =
               mp1.id_mpikirakira

          JOIN mpikirakira mp2
            ON kaonty.Mpanamarina =
               mp2.id_mpikirakira

          ORDER BY
            Daty DESC
          `
        );

    }

    else {

      result =
        db.getAllSync(
          `
          SELECT

            kaonty.*,

            mp1.id_mpikirakira
              as MpamenoId,

            mp1.anarana
              as Mpameno,

            mp2.id_mpikirakira
              as MpanamarinaId,

            mp2.anarana
              as Mpanamarina

          FROM kaonty

          JOIN mpikirakira mp1
            ON kaonty.Mpameno =
               mp1.id_mpikirakira

          JOIN mpikirakira mp2
            ON kaonty.Mpanamarina =
               mp2.id_mpikirakira

          WHERE
            kaonty.Karazany = ?

          ORDER BY
            Daty DESC
          `,
          [
            this.state.karazany,
          ]
        );

    }

    this.setState({

      liste: result,

      allData: result,

      annees,

    });

  };

  // ===================================================
  // SEARCH
  // ===================================================

  searchData = (text) => {

    const search =
      text.trim().toLowerCase();

    if (!search) {

      this.setState({
        liste: this.state.allData,
      });

      return;
    }

    const filtered =
      this.state.allData.filter(
        (item) => {

          const date =
            item.Daty
              ? item.Daty.toLowerCase()
              : "";

          const karazany =
            item.Karazany
              ? item.Karazany.toLowerCase()
              : "";

          const antony =
            item.Antony
              ? item.Antony.toLowerCase()
              : "";

          const mpameno =
            item.Mpameno
              ? item.Mpameno.toLowerCase()
              : "";

          const mpanamarina =
            item.Mpanamarina
              ? item.Mpanamarina.toLowerCase()
              : "";

          return (

            date.includes(search) ||

            karazany.includes(search) ||

            antony.includes(search) ||

            mpameno.includes(search) ||

            mpanamarina.includes(search)

          );

        }
      );

    this.setState({
      liste: filtered,
    });

  };

  // ===================================================
  // DELETE
  // ===================================================

  deleteItem = (item) => {

    Alert.alert(

      "Hamafa angona",

      "Tianao ve ny hamafa an'ity " +
      item.Karazany +
      " ity?",

      [

        {
          text: "Tsia",
          style: "cancel",
        },

        {
          text: "Eny",
          style: "destructive",

          onPress: () => {

            try {

              if (
                item.Karazany ===
                "Fanomezana"
              ) {

                db.runSync(
                  `
                  DELETE FROM kaonty
                  WHERE
                    Daty = ?
                  AND
                    Karazany = ?
                  `,
                  [
                    item.Daty,
                    item.Karazany,
                  ]
                );

              }

              else {

                db.runSync(
                  `
                  DELETE FROM kaonty
                  WHERE id = ?
                  `,
                  [
                    item.id,
                  ]
                );

              }

              this.loadData();

              this.ListeFacture();

              ToastAndroid.show(
                "Voafafa soa aman-tsara",
                ToastAndroid.SHORT
              );

            }

            catch (error) {

              Alert.alert(
                "Misy olana",
                "Tsy afaka namafa ilay angona."
              );

            }

          },

        },

      ]

    );

  };


  formatDate = (date) => {

    if (!date) return "";
  
    if (date.includes("-")) {
  
      const [aaaa, mm, jj] =
        date.split("-");
  
      return `${jj}/${mm}/${aaaa}`;
    }
  
    return date;
  };







  // ===================================================
  // CREATE PDF
  // ===================================================


  createPDF = async (item) => {

    try {
  
      // Maka ny données mitovy date + karazany
      const detail = db.getAllSync(
        `
        SELECT
          Antony,
          Montant
        FROM kaonty
        WHERE Daty = ?
        AND Karazany = ?
        ORDER BY id
        `,
        [
          item.Daty,
          item.Karazany,
        ]
      );
  
      // =================================
      // TOTAL
      // =================================
  
      let total = 0;
  
      detail.forEach((e) => {
        total += Number(e.Montant) || 0;
      });
  
  
      // =================================
      // OUVRIR S-24
      // =================================
  
      const asset = Asset.fromModule(
        require("../assets/S-24_MG.pdf")
      );
  
      await asset.downloadAsync();
  
      const existingPdfBytes =
        await FileSystem.readAsStringAsync(
          asset.localUri,
          {
            encoding:
              FileSystem.EncodingType.Base64,
          }
        );
  
      const pdfDoc =
        await PDFDocument.load(
          existingPdfBytes
        );
  
      const page =
        pdfDoc.getPages()[0];
  
      const font =
        await pdfDoc.embedFont(
          StandardFonts.Helvetica
        );
  
  
      // =================================
      // DATY
      // =================================
  
      page.drawText(
        this.formatDate(item.Daty) || "",
        {
          x: 315,
          y: 192,
          size: 8,
          font,
        }
      );
  
  
      // =================================
      // COCHER KARAZANY
      // =================================
  
      if (item.Karazany === "Fanomezana") {
  
        page.drawText("X", {
          x: 38,
          y: 175,
          size: 11,
          font,
        });
  
      }
  
      if (item.Karazany === "Vola Naloa") {
  
        page.drawText("X", {
          x: 170,
          y: 176,
          size: 11,
          font,
        });
  
      }
  
      if (
        item.Karazany ===
        "Boaty Fitehirizam-bola"
      ) {
  
        page.drawText("X", {
          x: 38,
          y: 163,
          size: 11,
          font,
        });
  
      }
  
      if (
        item.Karazany ===
        "Vola Nomena Mialoha"
      ) {
  
        page.drawText("X", {
          x: 170,
          y: 165,
          size: 11,
          font,
        });
  
      }
  
  
      // =================================
      // ANTONY + MONTANT
      // =================================
  
      if (item.Karazany !== "Fanomezana") {
  
        const e = detail[0];
  
        // ANTONY
        page.drawText(
          e?.Antony || "",
          {
            x: 35,
            y: 117,
            size: 8,
            font,
          }
        );
  
        // MONTANT
        page.drawText(
          Number(e?.Montant || 0)
            .toLocaleString(),
          {
            x: 305,
            y: 117,
            size: 8,
            font,
          }
        );
  
      }
  
  
      // =================================
      // FANOMEZANA
      // =================================
  
      if (item.Karazany === "Fanomezana") {
  
        detail.forEach((e) => {
  
          const montant =
            Number(e.Montant) || 0;
  
  
          // ASA MANERAN-TANY
          if (
            e.Antony ===
            "Asa maneran-tany"
          ) {
  
            page.drawText(
              montant.toLocaleString(),
              {
                x: 305,
                y: 147,
                size: 8,
                font,
              }
            );
  
          }
  
  
          // FANDANIANA FIANGONANA
          if (
            e.Antony ===
            "Fandanian'ny fiangonana"
          ) {
  
            page.drawText(
              montant.toLocaleString(),
              {
                x: 305,
                y: 131,
                size: 8,
                font,
              }
            );
  
          }
  
        });
  
      }
  
  
      // =================================
      // TOTAL
      // =================================
  
      page.drawText(
        total.toLocaleString() + " Ar",
        {
          x: 305,
          y: 74,
          size: 9,
          font,
        }
      );
  
  
      // =================================
      // NOFENOIN'I
      // =================================
  
      page.drawText(
        item.Mpameno || "",
        {
          x: 80,
          y: 50,
          size: 11,
          font,
        }
      );
  
  
      // =================================
      // NOHAMARININ'I
      // =================================
  
      page.drawText(
        item.Mpanamarina || "",
        {
          x: 275,
          y: 50,
          size: 11,
          font,
        }
      );
  
  
      // =================================
      // SAVE
      // =================================
  
      const pdfBytes =
        await pdfDoc.save();
  
      const fileUri =
        FileSystem.documentDirectory +
        "S24-MG-" +
        Date.now() +
        ".pdf";
  
      await FileSystem.writeAsStringAsync(
        fileUri,
        Buffer
          .from(pdfBytes)
          .toString("base64"),
        {
          encoding:
            FileSystem.EncodingType.Base64,
        }
      );
  
  
      // =================================
      // SHARE
      // =================================
  
      await Sharing.shareAsync(
        fileUri
      );
  
    }
  
    catch (error) {
  
      console.log(
        "S24 ERROR:",
        error
      );
  
      Alert.alert(
        "Erreur",
        "Tsy nahavita namorona PDF"
      );
  
    }
  
  };


  // ===================================================
  // LISTE FACTURE
  // ===================================================

  ListeFacture = () => {

    const result =
      db.getAllSync(
        `
        SELECT

          MIN(id) as id,

          Daty,

          Karazany,

          mp1.anarana
            as Mpameno,

          mp2.anarana
            as Mpanamarina,

          GROUP_CONCAT(
            Antony ||
            ' = ' ||
            Montant ||
            ' Ar ',
            '\n'
          ) as Antony,

          SUM(Montant)
            as Montant

        FROM kaonty

        JOIN mpikirakira mp1
          ON kaonty.Mpameno =
             mp1.id_mpikirakira

        JOIN mpikirakira mp2
          ON kaonty.Mpanamarina =
             mp2.id_mpikirakira

        GROUP BY
          Daty,
          Karazany

        ORDER BY
          Daty DESC
        `
      );

    this.setState({

      listeFacture: result,

      allFacture: result,

    });

  };

  // ===================================================
  // RENDER ITEM
  // ===================================================

  renderItem = ({ item }) => {

    const C = this.getTheme();

    return (

      <View
        style={[
          styles.cardItem,
          {
            backgroundColor: C.card,
            borderColor: C.border,
          },
        ]}
      >

        {/* HEADER */}

        <View style={styles.cardHeader}>

          <View style={styles.dateBox}>

            <View
              style={[
                styles.dateIconBox,
                {
                  backgroundColor:
                    C.iconBackground,
                },
              ]}
            >

              <Ionicons
                name="calendar-outline"
                size={18}
                color={C.primary}
              />

            </View>

            <Text
              style={[
                styles.dateTextCustom,
                {
                  color: C.text,
                },
              ]}
            >
              {item.Daty}
            </Text>

          </View>

          <View
            style={[
              styles.amountBox,
              {
                backgroundColor:
                  C.iconBackground,
              },
            ]}
          >

            <Text
              style={[
                styles.amount,
                {
                  color: C.primary,
                },
              ]}
            >

              {Number(
                item.Montant
              ).toLocaleString()}{" "}

              Ar

            </Text>

          </View>

        </View>

        {/* KARAZANY */}

        <View style={styles.row}>

          <Ionicons
            name="folder-outline"
            size={19}
            color={C.primary}
          />

          <Text
            style={[
              styles.label,
              {
                color:
                  C.secondaryText,
              },
            ]}
          >
            Karazany
          </Text>

          <Text
            style={[
              styles.value,
              {
                color: C.text,
              },
            ]}
            numberOfLines={2}
          >
            {item.Karazany}
          </Text>

        </View>

        {/* ANTONY */}

        <View style={styles.row}>

          <Ionicons
            name="document-text-outline"
            size={19}
            color={C.primary}
          />

          <Text
            style={[
              styles.label,
              {
                color:
                  C.secondaryText,
              },
            ]}
          >
            Momba azy
          </Text>

          <Text
            style={[
              styles.value,
              {
                color: C.text,
              },
            ]}
            numberOfLines={3}
          >
            {item.Antony || "-"}
          </Text>

        </View>

        {/* MPAMENO */}

        <View style={styles.row}>

          <Ionicons
            name="person-outline"
            size={19}
            color={C.primary}
          />

          <Text
            style={[
              styles.label,
              {
                color:
                  C.secondaryText,
              },
            ]}
          >
            Mpameno
          </Text>

          <Text
            style={[
              styles.value,
              {
                color: C.text,
              },
            ]}
            numberOfLines={1}
          >
            {item.Mpameno || "-"}
          </Text>

        </View>

        {/* MPANAMARINA */}

        <View style={styles.row}>

          <Ionicons
            name="shield-checkmark-outline"
            size={19}
            color={C.primary}
          />

          <Text
            style={[
              styles.label,
              {
                color:
                  C.secondaryText,
              },
            ]}
          >
            Mpanamarina
          </Text>

          <Text
            style={[
              styles.value,
              {
                color: C.text,
              },
            ]}
            numberOfLines={1}
          >
            {item.Mpanamarina || "-"}
          </Text>

        </View>

        {/* ACTIONS */}

        <View
          style={[
            styles.footer,
            {
              borderTopColor:
                C.divider,
            },
          ]}
        >

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor:
                  C.blue,
              },
            ]}
            activeOpacity={0.8}
            onPress={() =>
              this.openModal(item)
            }
          >

            <Ionicons
              name="create-outline"
              color="#FFFFFF"
              size={20}
            />

          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor:
                  C.danger,
              },
            ]}
            activeOpacity={0.8}
            onPress={() =>
              this.deleteItem(item)
            }
          >

            <Ionicons
              name="trash-outline"
              color="#FFFFFF"
              size={20}
            />

          </TouchableOpacity>

          <TouchableOpacity
  style={[
    styles.actionButton,
    {
      backgroundColor: C.primary,
    },
  ]}
  activeOpacity={0.8}
  onPress={() =>
    this.createPDF(item)
  }
>
  <Ionicons
    name="document-text-outline"
    color="#FFFFFF"
    size={20}
  />
</TouchableOpacity>

        </View>

      </View>

    );

  };

  // ===================================================
  // RENDER
  // ===================================================

  render() {


    const C = this.getTheme();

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
            NAVBAR
        ================================================= */}

        <CustomAppBar
          title="Vola miditra sy mivoaka"
          navigation={
            this.props.navigation
          }
        />


        {/* =================================================
            SEARCH
        ================================================= */}

        <Searchbar

          placeholder="Karohy..."

          value={
            this.state.Fikarohana
          }

          onChangeText={(text) => {

            this.setState({
              Fikarohana: text,
            });

            this.searchData(text);

          }}

          iconColor={C.primary}

          placeholderTextColor={
            C.placeholder
          }

          style={[
            styles.searchbar,
            {
              backgroundColor:
                C.surface,

              borderColor:
                C.border,
            },
          ]}

          inputStyle={[
            styles.searchInput,
            {
              color: C.text,
            },
          ]}

          theme={{
            colors: {
              primary: C.primary,
              text: C.text,
              placeholder: C.placeholder,
              background: C.surface,
            },
          }}

        />

        {/* =================================================
            FILTERS
        ================================================= */}

        <View
          style={styles.filterRow}
        >

          {/* MOIS */}

          <Dropdown

            style={[
              styles.dropdown,
              {
                backgroundColor:
                  C.surface,
                borderColor:
                  C.border,
              },
            ]}

            data={moisData}

            search

            maxHeight={300}

            labelField="label"

            valueField="value"

            placeholder="Volana"

            searchPlaceholder="Karohy..."

            value={
              this.state.mois
            }

            onChange={(item) => {

              this.setState(
                {
                  mois:
                    item.value,
                },
                () =>
                  this.filterData()
              );

            }}

            selectedTextStyle={[
              styles.dropdownSelected,
              {
                color: C.text,
              },
            ]}

            placeholderStyle={[
              styles.dropdownPlaceholder,
              {
                color:
                  C.placeholder,
              },
            ]}

            itemTextStyle={[
              styles.dropdownItemText,
              {
                color: C.text,
              },
            ]}

            containerStyle={{
              backgroundColor:
                C.surface,
              borderColor:
                C.border,
            }}

          />

          {/* TAONA */}

          <Dropdown

            style={[
              styles.dropdown,
              {
                backgroundColor:
                  C.surface,
                borderColor:
                  C.border,
              },
            ]}

            search

            data={
              this.state.annees
            }

            maxHeight={300}

            labelField="label"

            valueField="value"

            placeholder="Taona"

            searchPlaceholder="Karohy..."

            value={
              this.state.annee
            }

            onChange={(item) => {

              this.setState(
                {
                  annee:
                    item.value,
                },
                () =>
                  this.filterData()
              );

            }}

            selectedTextStyle={[
              styles.dropdownSelected,
              {
                color: C.text,
              },
            ]}

            placeholderStyle={[
              styles.dropdownPlaceholder,
              {
                color:
                  C.placeholder,
              },
            ]}

            itemTextStyle={[
              styles.dropdownItemText,
              {
                color: C.text,
              },
            ]}

            containerStyle={{
              backgroundColor:
                C.surface,
              borderColor:
                C.border,
            }}

          />

        </View>

        {/* =================================================
            TABS
        ================================================= */}

        <View
          style={[
            styles.tabContainer,
            {
              backgroundColor:
                C.surface,

              borderBottomColor:
                C.divider,
            },
          ]}
        >

          <TabView

            navigationState={{

              index:
                this.state.index,

              routes:
                this.state.routes,

            }}

            onIndexChange={
              this.onIndexChange
            }

            renderScene={() => null}

            initialLayout={{

              width:
                Dimensions
                  .get("window")
                  .width,

            }}

            renderTabBar={(props) => (

              <TabBar

                {...props}

                scrollEnabled

                indicatorStyle={[
                  styles.tabIndicator,
                  {
                    backgroundColor:
                      C.primary,
                  },
                ]}

                style={[
                  styles.tabBar,
                  {
                    backgroundColor:
                      C.surface,
                  },
                ]}

                activeColor={
                  C.primary
                }

                inactiveColor={
                  C.secondaryText
                }

                tabStyle={
                  styles.tabStyle
                }

                labelStyle={
                  styles.tabLabel
                }

                pressColor={
                  C.iconBackground
                }

              />

            )}

          />

        </View>

        {/* =================================================
            LIST
        ================================================= */}

        <FlatList

          data={
            this.state.liste
          }

          keyExtractor={
            (item, index) =>
              item.id
                ? item.id.toString()
                : index.toString()
          }

          renderItem={
            this.renderItem
          }

          showsVerticalScrollIndicator={
            false
          }

          contentContainerStyle={
            styles.listContent
          }

          ListEmptyComponent={() => (

            <View
              style={
                styles.emptyContainer
              }
            >

              <View
                style={[
                  styles.emptyIconBox,
                  {
                    backgroundColor:
                      C.emptyBackground,
                  },
                ]}
              >

                <Ionicons
                  name="search-outline"
                  size={42}
                  color={
                    C.placeholder
                  }
                />

              </View>

              <Text
                style={[
                  styles.emptyTitle,
                  {
                    color: C.text,
                  },
                ]}
              >
                Tsy misy valiny
              </Text>

              <Text
                style={[
                  styles.emptyText,
                  {
                    color:
                      C.secondaryText,
                  },
                ]}
              >
                Tsy nahitana angona
                mifanaraka amin'ny
                fikarohana.
              </Text>

            </View>

          )}

        />

        {/* =================================================
            MODAL
        ================================================= */}

        <Modal

          visible={
            this.state.modalVisible
          }

          transparent

          animationType="slide"

          onRequestClose={() =>
            this.setState({
              modalVisible: false,
            })
          }

        >

          <View
            style={[
              styles.modalOverlay,
              {
                backgroundColor:
                  C.modalOverlay,
              },
            ]}
          >

            <View
              style={[
                styles.modalContainer,
                {
                  backgroundColor:
                    C.card,
                },
              ]}
            >

              {/* HEADER */}

              <View
                style={
                  styles.modalHeader
                }
              >

                <View>

                  <Text
                    style={[
                      styles.modalTitle,
                      {
                        color: C.text,
                      },
                    ]}
                  >
                    Fanovana
                  </Text>

                  <Text
                    style={[
                      styles.modalSubtitle,
                      {
                        color:
                          C.secondaryText,
                      },
                    ]}
                  >
                    Ovay ny mombamomba
                    ny angona
                  </Text>

                </View>

                <TouchableOpacity

                  style={[
                    styles.closeButton,
                    {
                      backgroundColor:
                        C.cancelBackground,
                    },
                  ]}

                  onPress={() =>
                    this.setState({
                      modalVisible:
                        false,
                    })
                  }

                >

                  <Ionicons
                    name="close"
                    size={22}
                    color={
                      C.secondaryText
                    }
                  />

                </TouchableOpacity>

              </View>

              {/* DATE */}

              <Text
                style={[
                  styles.fieldLabel,
                  {
                    color: C.text,
                  },
                ]}
              >
                Daty
              </Text>

              <TouchableOpacity

                style={[
                  styles.modalInputContainer,
                  {
                    backgroundColor:
                      C.surface,
                    borderColor:
                      C.border,
                  },
                ]}

                activeOpacity={0.8}

                onPress={() =>
                  this.setState({
                    show: true,
                  })
                }

              >

                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={
                    C.primary
                  }
                />

                <Text
                  style={[
                    styles.dateText,
                    {
                      color: C.text,
                    },
                  ]}
                >
                  {
                    this.state.Daty
                      .toLocaleDateString()
                  }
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
                    this.state.Daty
                  }

                  mode="date"

                  display={
                    Platform.OS === "ios"
                      ? "spinner"
                      : "default"
                  }

                  onChange={(
                    e,
                    selectedDate
                  ) =>

                    this.setState({

                      show: false,

                      Daty:
                        selectedDate ||
                        this.state.Daty,

                    })

                  }

                />

              )}

              {/* MONTANT */}

              <Text
                style={[
                  styles.fieldLabel,
                  {
                    color: C.text,
                  },
                ]}
              >
                Vola
              </Text>

              <View
                style={[
                  styles.modalInputContainer,
                  {
                    backgroundColor:
                      C.surface,
                    borderColor:
                      C.border,
                  },
                ]}
              >

                <Ionicons
                  name="cash-outline"
                  size={20}
                  color={
                    C.primary
                  }
                />

                <TextInput

                  style={[
                    styles.modalInput,
                    {
                      color: C.text,
                    },
                  ]}

                  keyboardType="numeric"

                  placeholder="Ampidiro ny vola"

                  placeholderTextColor={
                    C.placeholder
                  }

                  value={
                    this.state.Montant
                  }

                  onChangeText={(text) =>
                    this.setState({
                      Montant: text,
                    })
                  }

                />

                <Text
                  style={[
                    styles.currency,
                    {
                      color:
                        C.secondaryText,
                    },
                  ]}
                >
                  Ar
                </Text>

              </View>

              {/* MPAMENO */}

              <Text
                style={[
                  styles.fieldLabel,
                  {
                    color: C.text,
                  },
                ]}
              >
                Mpameno
              </Text>

              <Dropdown

                style={[
                  styles.modalDropdown,
                  {
                    backgroundColor:
                      C.surface,
                    borderColor:
                      C.border,
                  },
                ]}

                data={
                  this.state.lisitraMp
                }

                labelField="label"

                valueField="value"

                placeholder=
                  "Safidio ny mpameno"

                value={
                  this.state.Mpameno
                }

                onChange={(item) =>
                  this.setState({
                    Mpameno:
                      item.value,
                  })
                }

                selectedTextStyle={[
                  styles.dropdownSelected,
                  {
                    color: C.text,
                  },
                ]}

                placeholderStyle={[
                  styles.dropdownPlaceholder,
                  {
                    color:
                      C.placeholder,
                  },
                ]}

                itemTextStyle={[
                  styles.dropdownItemText,
                  {
                    color: C.text,
                  },
                ]}

                containerStyle={{
                  backgroundColor:
                    C.surface,
                  borderColor:
                    C.border,
                }}

              />

              {/* MPANAMARINA */}

              <Text
                style={[
                  styles.fieldLabel,
                  {
                    color: C.text,
                  },
                ]}
              >
                Mpanamarina
              </Text>

              <Dropdown

                style={[
                  styles.modalDropdown,
                  {
                    backgroundColor:
                      C.surface,
                    borderColor:
                      C.border,
                  },
                ]}

                data={
                  this.state.lisitraMp
                }

                labelField="label"

                valueField="value"

                placeholder=
                  "Safidio ny mpanamarina"

                value={
                  this.state.Mpanamarina
                }

                onChange={(item) =>
                  this.setState({
                    Mpanamarina:
                      item.value,
                  })
                }

                selectedTextStyle={[
                  styles.dropdownSelected,
                  {
                    color: C.text,
                  },
                ]}

                placeholderStyle={[
                  styles.dropdownPlaceholder,
                  {
                    color:
                      C.placeholder,
                  },
                ]}

                itemTextStyle={[
                  styles.dropdownItemText,
                  {
                    color: C.text,
                  },
                ]}

                containerStyle={{
                  backgroundColor:
                    C.surface,
                  borderColor:
                    C.border,
                }}

              />

              {/* ACTIONS */}

              <View
                style={
                  styles.modalActions
                }
              >

                <TouchableOpacity

                  style={[
                    styles.cancelButton,
                    {
                      backgroundColor:
                        C.cancelBackground,
                    },
                  ]}

                  activeOpacity={0.8}

                  onPress={() =>
                    this.setState({
                      modalVisible:
                        false,
                    })
                  }

                >

                  <Text
                    style={[
                      styles.cancelText,
                      {
                        color:
                          C.secondaryText,
                      },
                    ]}
                  >
                    Hiala
                  </Text>

                </TouchableOpacity>

                <TouchableOpacity

                  style={[
                    styles.saveButton,this.state.loading && styles.buttonLoading,
                    {
                      backgroundColor:
                        C.primary,
                    },
                  ]}

                  activeOpacity={0.8}
                  disabled={this.state.loading}

                  onPress={
                    this.modifier
                  }

                >


                  {/* test debut */}


              {this.state.loading? (

                /* ======================================
                   LOADING
                ====================================== */

                <>

                  <ActivityIndicator

                    size="small"

                    color="#FFFFFF"

                  />


                  <Text style={styles.saveText}>

                    Tehirizina...

                  </Text>

                </>

              ) : (

                /* ======================================
                   NORMAL
                ====================================== */

                <>

                  <Ionicons
                    name="checkmark-outline"
                    size={19}
                    color="#FFFFFF"
                  />

                  <Text
                    style={
                      styles.saveText
                    }
                  >
                    Tehirizo
                  </Text>


                </>

              )}











                  {/* test fin */}









                </TouchableOpacity>

              </View>

            </View>

          </View>

        </Modal>

      </View>

    );

  }

}

// =====================================================
// ATO DAHOLO NY STYLE AN'ILAY PEJY VOLA MIDITRA SY MIVOAKA
// =====================================================

const styles = StyleSheet.create({

  screen: {
    flex: 1,
  },

  // ===================================================
  // SEARCH
  // ===================================================

  searchbar: {
    marginHorizontal: 15,
    marginTop: 12,
    marginBottom: 10,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    elevation: 1,
  },

  searchInput: {
    fontSize: 15,
  },

  // ===================================================
  // FILTERS
  // ===================================================

  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 15,
    marginBottom: 10,
  },

  dropdown: {
    width: "48%",
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 13,
    borderWidth: 1,
  },

  dropdownSelected: {
    fontSize: 14,
  },

  dropdownPlaceholder: {
    fontSize: 14,
  },

  dropdownItemText: {
    fontSize: 14,
  },

  // ===================================================
  // TABS
  // ===================================================

  tabContainer: {
    height: 50,
    borderBottomWidth: 1,
  },

  tabBar: {
    elevation: 0,
    shadowOpacity: 0,
  },

  tabIndicator: {
    height: 3,
    borderRadius: 3,
  },

  tabStyle: {
    width: "auto",
    paddingHorizontal: 15,
  },

  tabLabel: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "none",
  },

  // ===================================================
  // LIST
  // ===================================================

  listContent: {
    paddingTop: 7,
    paddingBottom: 130,
  },

  // ===================================================
  // CARD
  // ===================================================

  cardItem: {
    marginHorizontal: 15,
    marginVertical: 7,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 7,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  dateBox: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  dateIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  dateTextCustom: {
    marginLeft: 9,
    fontSize: 14,
    fontWeight: "700",
  },

  amountBox: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  amount: {
    fontWeight: "700",
    fontSize: 15,
  },

  // ===================================================
  // ROW
  // ===================================================

  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },

  label: {
    width: 92,
    marginLeft: 9,
    fontWeight: "600",
    fontSize: 14,
  },

  value: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },

  // ===================================================
  // ACTIONS
  // ===================================================

  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
    paddingTop: 13,
    borderTopWidth: 1,
  },

  actionButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 9,
  },

  // ===================================================
  // EMPTY
  // ===================================================

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 65,
    paddingHorizontal: 35,
  },

  emptyIconBox: {
    width: 82,
    height: 82,
    borderRadius: 41,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    marginTop: 15,
    fontSize: 18,
    fontWeight: "700",
  },

  emptyText: {
    marginTop: 6,
    textAlign: "center",
    lineHeight: 20,
    fontSize: 14,
  },

  // ===================================================
  // MODAL
  // ===================================================

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },

  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: "700",
  },

  modalSubtitle: {
    marginTop: 4,
    fontSize: 13,
  },

  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },

  // ===================================================
  // MODAL FIELDS
  // ===================================================

  fieldLabel: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
    marginTop: 5,
  },

  modalInputContainer: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    marginBottom: 11,
  },

  dateText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },

  modalInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },

  currency: {
    fontSize: 14,
    fontWeight: "700",
  },

  modalDropdown: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 13,
    borderWidth: 1,
    marginBottom: 10,
  },

  // ===================================================
  // MODAL ACTIONS
  // ===================================================

  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
  },

  cancelButton: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  cancelText: {
    fontSize: 15,
    fontWeight: "700",
  },

  saveButton: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },

  saveText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  buttonLoading: {

    opacity: 0.85,

  },

});

