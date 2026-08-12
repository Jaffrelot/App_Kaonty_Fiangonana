import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { Text } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import db from "../database";
import CustomAppBar from "../Component/CustomAppBar";
import { Dropdown } from "react-native-element-dropdown";

// Mode azo ovaina maizina sy mazava arakaraka izay mety aminao
import { ThemeContext } from "../ThemeContext";


// Ny données an'ny volana rehetra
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
  { label: "Desambra", value: "12" }
];

export default class Fandraisana extends React.Component {

  // Manao declaration an'ilay mode dark et light 
  static contextType = ThemeContext;

  state = {
    TotalyRehetra: [],
    TotalyVolaMivoaka: [],
    AmbimBola: 0,

    // Alaina ho azy ny volana sy taona androany
    mois: (new Date().getMonth() + 1)
      .toString()
      .padStart(2, '0'),

    annee: new Date().getFullYear().toString(),

    annees: [],

    pourcentageMiditra: 0,
    pourcentageMivoaka: 0
  };


  componentDidMount() {
    this.loadAnnees();
    this.loadData();

    this.unsubscribe = this.props.navigation.addListener("focus", () => {
      this.loadAnnees();
      this.loadData();
    });
  }


  componentWillUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }


// Maka an'ilay Taona izay misy rehetra anaty données

  loadAnnees = () => {
    try {
      const years = db.getAllSync(`
        SELECT DISTINCT 
        strftime('%Y', Daty) as annee 
        FROM kaonty 
        ORDER BY annee DESC
      `);

      this.setState({
        annees: years.map(item => ({
          label: item.annee,
          value: item.annee
        }))
      });

    } catch (e) {
      console.log(e);
    }
  };


  loadData = () => {
    try {

      const { mois, annee } = this.state;

      if (!mois || !annee) return;


      // =================================================
      // ITY VOLANA
      // =================================================

      const result = db.getAllSync(
        `SELECT IFNULL(SUM(Montant),0) AS Totaly
         FROM kaonty
         WHERE Karazany='Fanomezana'
         AND strftime('%Y', Daty)=?
         AND strftime('%m', Daty)=?`,
        [annee, mois]
      );


      const resultVolaMivoaka = db.getAllSync(
        `SELECT IFNULL(SUM(Montant),0) AS TotalyVolaMivoakaRehetra
         FROM kaonty
         WHERE Karazany<>'Fanomezana'
         AND strftime('%Y', Daty)=?
         AND strftime('%m', Daty)=?`,
        [annee, mois]
      );


      const totalyFanomezana =
        Number(result[0].Totaly);

      const totalyMivoaka =
        Number(
          resultVolaMivoaka[0]
            .TotalyVolaMivoakaRehetra
        );


      // =================================================
      // VOLANA LASA
      // =================================================

      let moisLasa = Number(mois) - 1;
      let anneeLasa = Number(annee);

      if (moisLasa === 0) {
        moisLasa = 12;
        anneeLasa--;
      }

      moisLasa =
        moisLasa
          .toString()
          .padStart(2, "0");

      anneeLasa =
        anneeLasa.toString();


      const resultMiditraLasa = db.getAllSync(
        `SELECT IFNULL(SUM(Montant),0) AS Totaly
         FROM kaonty
         WHERE Karazany='Fanomezana'
         AND strftime('%Y', Daty)=?
         AND strftime('%m', Daty)=?`,
        [anneeLasa, moisLasa]
      );


      const resultMivoakaLasa = db.getAllSync(
        `SELECT IFNULL(SUM(Montant),0) AS Totaly
         FROM kaonty
         WHERE Karazany<>'Fanomezana'
         AND strftime('%Y', Daty)=?
         AND strftime('%m', Daty)=?`,
        [anneeLasa, moisLasa]
      );


      const totalyFanomezanaLasa =
        Number(resultMiditraLasa[0].Totaly);

      const totalyMivoakaLasa =
        Number(resultMivoakaLasa[0].Totaly);


      // =================================================
      // POURCENTAGE
      // =================================================

      let pourcentageMiditra = 0;
      let pourcentageMivoaka = 0;


      if (totalyFanomezanaLasa > 0) {

        pourcentageMiditra =
          (
            (totalyFanomezana -
              totalyFanomezanaLasa) *
            100
          ) /
          totalyFanomezanaLasa;

      }


      if (totalyMivoakaLasa > 0) {

        pourcentageMivoaka =
          (
            (totalyMivoaka -
              totalyMivoakaLasa) *
            100
          ) /
          totalyMivoakaLasa;

      }


      this.setState({

        TotalyRehetra:
          result,

        TotalyVolaMivoaka:
          resultVolaMivoaka,

        AmbimBola:
          totalyFanomezana -
          totalyMivoaka,

        pourcentageMiditra,

        pourcentageMivoaka,

      });


    } catch (e) {

      console.log(e);

    }
  };


  render() {

    // Maka an'ilay dark et light mode avy amin'ny import teny aloha mba hahafahana mampiasa azy
    const { theme } = this.context;
    const { cardColor } = this.context;


    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor:
              theme.colors.background
          }
        ]}
      >

        {/* =================================================
            APP BAR
        ================================================= */}

        <CustomAppBar
          title="Fandraisana"
          navigation={this.props.navigation}
        />


        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* =================================================
              HERO CARD
          ================================================= */}

          <View
            style={[
              styles.heroCard,
              {
                backgroundColor:
                  cardColor.card
              }
            ]}
          >

            <View style={styles.heroIcon}>

              <Ionicons
                name="wallet-outline"
                size={30}
                color="#0F9DA4"
              />

            </View>


            <View
              style={{
                flex: 1,
                marginLeft: 14
              }}
            >

              <Text
                style={[
                  styles.heroTitle,
                  {
                    color:
                      cardColor.text
                  }
                ]}
              >
                Fitantanana Kaonty
              </Text>


              <Text
                style={[
                  styles.heroSubtitle,
                  {
                    color:
                      theme.colors
                        .onSurfaceVariant
                  }
                ]}
              >
                Araho maso ny vola miditra
                sy mivoaka ary ny ambim-bola.
              </Text>

            </View>

          </View>


          {/* =================================================
              FILTRE DATY
          ================================================= */}

          <View
            style={styles.filterSection}
          >

            <Text
              style={[
                styles.sectionTitle,
                {
                  color:
                    theme.colors.onSurface
                }
              ]}
            >
              Fijerena ny vanim-potoana
            </Text>


            <View
              style={styles.filterContainer}
            >

              <View
                style={{
                  flex: 1,
                  marginRight: 5
                }}
              >

                <Dropdown

                  style={[
                    styles.dropdownStyle,
                    {
                      backgroundColor:
                        theme.colors.surface,

                      borderColor:
                        theme.colors.outline
                    }
                  ]}

                  placeholderStyle={[
                    styles.placeholderStyle,
                    {
                      color:
                        theme.colors
                          .onSurfaceVariant
                    }
                  ]}

                  selectedTextStyle={[
                    styles.selectedTextStyle,
                    {
                      color:
                        theme.colors.onSurface
                    }
                  ]}

                  data={moisData}

                  labelField="label"

                  valueField="value"

                  placeholder="Volana"

                  value={this.state.mois}

                  onChange={(item) =>
                    this.setState(
                      {
                        mois: item.value
                      },
                      () => this.loadData()
                    )
                  }

                />

              </View>


              <View
                style={{
                  flex: 1,
                  marginLeft: 5
                }}
              >

                <Dropdown

                  style={[
                    styles.dropdownStyle,
                    {
                      backgroundColor:
                        theme.colors.surface,

                      borderColor:
                        theme.colors.outline
                    }
                  ]}

                  placeholderStyle={[
                    styles.placeholderStyle,
                    {
                      color:
                        theme.colors
                          .onSurfaceVariant
                    }
                  ]}

                  selectedTextStyle={[
                    styles.selectedTextStyle,
                    {
                      color:
                        theme.colors.onSurface
                    }
                  ]}

                  data={this.state.annees}

                  labelField="label"

                  valueField="value"

                  placeholder="Taona"

                  value={this.state.annee}

                  onChange={(item) =>
                    this.setState(
                      {
                        annee: item.value
                      },
                      () => this.loadData()
                    )
                  }

                />

              </View>

            </View>

          </View>


          {/* =================================================
              VARIATION — VOLA MIDITRA
          ================================================= */}

          <View
            style={styles.variationSection}
          >

            <View
              style={[
                styles.variationBadge,
                {
                  backgroundColor:
                    this.state
                      .pourcentageMiditra >= 0
                      ? "#E8F5E9"
                      : "#FFEBEE"
                }
              ]}
            >

              <Ionicons
                name={
                  this.state
                    .pourcentageMiditra >= 0
                    ? "trending-up"
                    : "trending-down"
                }
                size={15}
                color={
                  this.state
                    .pourcentageMiditra >= 0
                    ? "#2E7D32"
                    : "#D32F2F"
                }
              />

              <Text
                style={[
                  styles.variationPercentage,
                  {
                    color:
                      this.state
                        .pourcentageMiditra >= 0
                        ? "#2E7D32"
                        : "#D32F2F"
                  }
                ]}
              >
                {Math.abs(
                  this.state
                    .pourcentageMiditra
                ).toFixed(1)}%
              </Text>

            </View>


            <Text
              style={[
                styles.variationLabel,
                {
                  color:
                    theme.colors
                      .onSurfaceVariant
                }
              ]}
            >
              Vola miditra raha oharina
              tamin'ny volana lasa
            </Text>

          </View>


          {/* =================================================
              VARIATION — VOLA MIVOAKA
          ================================================= */}

          <View
            style={[
              styles.variationSection,
              {
                marginBottom: 16
              }
            ]}
          >

            <View
              style={[
                styles.variationBadge,
                {
                  backgroundColor:
                    this.state
                      .pourcentageMivoaka <= 0
                      ? "#E8F5E9"
                      : "#FFEBEE"
                }
              ]}
            >

              <Ionicons
                name={
                  this.state
                    .pourcentageMivoaka <= 0
                    ? "trending-down"
                    : "trending-up"
                }
                size={15}
                color={
                  this.state
                    .pourcentageMivoaka <= 0
                    ? "#2E7D32"
                    : "#D32F2F"
                }
              />

              <Text
                style={[
                  styles.variationPercentage,
                  {
                    color:
                      this.state
                        .pourcentageMivoaka <= 0
                        ? "#2E7D32"
                        : "#D32F2F"
                  }
                ]}
              >
                {Math.abs(
                  this.state
                    .pourcentageMivoaka
                ).toFixed(1)}%
              </Text>

            </View>


            <Text
              style={[
                styles.variationLabel,
                {
                  color:
                    theme.colors
                      .onSurfaceVariant
                }
              ]}
            >
              Vola mivoaka raha oharina
              tamin'ny volana lasa
            </Text>

          </View>


          {/* =================================================
              DASHBOARD
          ================================================= */}

          <View style={styles.dashboardHeader}>

            <Text
              style={[
                styles.sectionTitle,
                {
                  color:
                    theme.colors.onSurface
                }
              ]}
            >
              Famintinana
            </Text>

          </View>


          <View
            style={styles.Resume}
          >

            {/* =================================================
                TOTALY VOLA MIDITRA
            ================================================= */}

            <View
              style={[
                styles.ContainerResume,
                {
                  backgroundColor:
                    cardColor.card
                }
              ]}
            >

              <View
                style={[
                  styles.cardIcon,
                  {
                    backgroundColor:
                      "#E0F2F1"
                  }
                ]}
              >

                <Ionicons
                  name="cash-outline"
                  size={23}
                  color="#0F9DA4"
                />

              </View>


              <Text
                style={[
                  styles.cardValue,
                  {
                    color:
                      cardColor.text
                  }
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {Number(
                  this.state
                    .TotalyRehetra[0]
                    ?.Totaly || 0
                ).toLocaleString(
                  "fr-FR"
                )} Ar
              </Text>


              <Text
                style={[
                  styles.cardLabel,
                  {
                    color:
                      theme.colors
                        .onSurfaceVariant
                  }
                ]}
              >
                Vola Miditra
              </Text>

            </View>


            {/* =================================================
                TOTALY VOLA MIVOAKA
            ================================================= */}

            <View
              style={[
                styles.ContainerResume,
                {
                  backgroundColor:
                    cardColor.card
                }
              ]}
            >

              <View
                style={[
                  styles.cardIcon,
                  {
                    backgroundColor:
                      "#FFF3E0"
                  }
                ]}
              >

                <Ionicons
                  name="arrow-up-outline"
                  size={23}
                  color="#F57C00"
                />

              </View>


              <Text
                style={[
                  styles.cardValue,
                  {
                    color:
                      cardColor.text
                  }
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {Number(
                  this.state
                    .TotalyVolaMivoaka[0]
                    ?.TotalyVolaMivoakaRehetra || 0
                ).toLocaleString(
                  "fr-FR"
                )} Ar
              </Text>


              <Text
                style={[
                  styles.cardLabel,
                  {
                    color:
                      theme.colors
                        .onSurfaceVariant
                  }
                ]}
              >
                Vola Mivoaka
              </Text>

            </View>


            {/* =================================================
                AMBIM-BOLA
            ================================================= */}

            <View
              style={[
                styles.ContainerResumeLarge,
                {
                  backgroundColor:
                    cardColor.card
                }
              ]}
            >

              <View
                style={[
                  styles.cardIconLarge,
                  {
                    backgroundColor:
                      "#E0F2F1"
                  }
                ]}
              >

                <Ionicons
                  name="wallet-outline"
                  size={27}
                  color="#0F9DA4"
                />

              </View>


              <View
                style={{
                  marginLeft: 14,
                  flex: 1
                }}
              >

                <Text
                  style={[
                    styles.cardLabel,
                    {
                      color:
                        theme.colors
                          .onSurfaceVariant
                    }
                  ]}
                >
                  Ambim-bola (Solde)
                </Text>


                <Text
                  style={[
                    styles.cardValueLarge,
                    {
                      color: cardColor.text
                    }
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {Number(
                    this.state
                      .AmbimBola || 0
                  ).toLocaleString(
                    "fr-FR"
                  )} Ar
                </Text>

              </View>


              <Ionicons
                name="chevron-forward"
                size={20}
                color={
                  theme.colors
                    .onSurfaceVariant
                }
              />

            </View>

          </View>


        </ScrollView>

      </View>
    );
  }
}


// ======================================================
// ATO DAHOLO NY STYLE AN'ILAY PEJY FANDRAISANA
// ======================================================

const styles = StyleSheet.create({

  // ====================================================
  // CONTAINER PRINCIPAL
  // ====================================================

  container: {
    flex: 1
  },


  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 130,
  },


  // ====================================================
  // HERO CARD
  // ====================================================

  heroCard: {

    borderRadius: 16,

    paddingVertical: 18,

    paddingHorizontal: 18,

    flexDirection: "row",

    alignItems: "center",

    marginBottom: 20,

    elevation: 3,

    shadowColor: "#000",

    shadowOpacity: 0.06,

    shadowRadius: 7,

    shadowOffset: {
      width: 0,
      height: 3
    }

  },


  heroIcon: {

    width: 54,

    height: 54,

    borderRadius: 27,

    backgroundColor: "#E0F2F1",

    justifyContent: "center",

    alignItems: "center"

  },


  heroTitle: {

    fontSize: 17,

    fontWeight: "700",

    letterSpacing: 0.1

  },


  heroSubtitle: {

    fontSize: 12,

    lineHeight: 18,

    marginTop: 4

  },


  // ====================================================
  // SECTION
  // ====================================================

  sectionTitle: {

    fontSize: 14,

    fontWeight: "700",

    letterSpacing: 0.2

  },


  // ====================================================
  // FILTER
  // ====================================================

  filterSection: {

    marginBottom: 10

  },


  filterContainer: {

    flexDirection: "row",

    marginTop: 9,

    marginBottom: 4

  },


  dropdownStyle: {

    height: 46,

    borderRadius: 11,

    paddingHorizontal: 13,

    borderWidth: 1

  },


  placeholderStyle: {

    fontSize: 13

  },


  selectedTextStyle: {

    fontSize: 13,

    fontWeight: "500"

  },


  // ====================================================
  // VARIATION
  // ====================================================

  variationSection: {

    flexDirection: "row",

    alignItems: "center",

    marginTop: 4,

    paddingHorizontal: 2

  },


  variationBadge: {

    minWidth: 49,

    height: 26,

    borderRadius: 13,

    paddingHorizontal: 8,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center"

  },


  variationPercentage: {

    fontSize: 11,

    fontWeight: "700",

    marginLeft: 3

  },


  variationLabel: {

    flex: 1,

    fontSize: 10.5,

    marginLeft: 7,

    lineHeight: 15

  },


  // ====================================================
  // DASHBOARD
  // ====================================================

  dashboardHeader: {

    marginTop: 3,

    marginBottom: 9

  },


  Resume: {

    flexDirection: "row",

    flexWrap: "wrap",

    justifyContent: "space-between"

  },


  // ====================================================
  // CARD NORMAL
  // ====================================================

  ContainerResume: {

    width: "48%",

    minHeight: 142,

    borderRadius: 14,

    padding: 15,

    marginBottom: 12,

    elevation: 2,

    shadowColor: "#000",

    shadowOpacity: 0.045,

    shadowRadius: 5,

    shadowOffset: {
      width: 0,
      height: 2
    }

  },


  // ====================================================
  // CARD AMBIM-BOLA
  // ====================================================

  ContainerResumeLarge: {

    width: "100%",

    minHeight: 88,

    borderRadius: 14,

    paddingVertical: 15,

    paddingHorizontal: 16,

    flexDirection: "row",

    alignItems: "center",

    elevation: 2,

    shadowColor: "#000",

    shadowOpacity: 0.045,

    shadowRadius: 5,

    shadowOffset: {
      width: 0,
      height: 2
    }

  },


  // ====================================================
  // ICON CARD
  // ====================================================

  cardIcon: {

    width: 44,

    height: 44,

    borderRadius: 22,

    justifyContent: "center",

    alignItems: "center"

  },


  cardIconLarge: {

    width: 50,

    height: 50,

    borderRadius: 25,

    justifyContent: "center",

    alignItems: "center"

  },


  // ====================================================
  // TEXT CARD
  // ====================================================

  cardLabel: {

    fontSize: 11.5,

    fontWeight: "600"

  },


  cardValue: {

    fontSize: 17,

    fontWeight: "800",

    marginTop: 11,

    marginBottom: 4,

    letterSpacing: -0.2

  },


  cardValueLarge: {

    fontSize: 21,

    fontWeight: "800",

    marginTop: 4,

    letterSpacing: -0.2

  }

});