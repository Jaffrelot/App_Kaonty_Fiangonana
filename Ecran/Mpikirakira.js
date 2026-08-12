import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  Alert,
  StyleSheet,
  ToastAndroid
} from "react-native";

import { FAB } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import db from "../database";
import CustomAppBar from "../Component/CustomAppBar";
import { Dropdown } from "react-native-element-dropdown";
import {UserContext} from "../UserContext";


import { ThemeContext } from '../ThemeContext';


// import { TextAlignment } from "pdf-lib";

const dataApprobation = [
  { label: "admin", value: "admin" },
  { label: "user", value: "user" }
];


export default class Mpikirakira extends React.Component {

  static contextType = UserContext;

  state = {
    liste: [],

    anarana: "",
    andraikitra: "",

    id: null,

    modalVisible: false,
    modalVisibleAjout: false,

    anaranaModif: "",
    andraikitraModif: "",
    roleModif:"",
  };

  componentDidMount() {
    this.loadData();

    this.unsubscribe = this.props.navigation.addListener("focus", () => {
      this.loadData();
    });
  }

  loadData = () => {

    const result = db.getAllSync(`
      SELECT *
      FROM mpikirakira
      ORDER BY anarana
    `);

    this.setState({
      liste: result
    });

  };

  // HANAMPY MPIKIRAKIRA AN'ILAY APP

  ajouter = () => {

    if (!this.state.anarana || !this.state.andraikitra) {

      Alert.alert("Erreur", "Complétez tous les champs");
      return;

    }

    db.runSync(
      `INSERT INTO mpikirakira(anarana,andraikitra)
       VALUES(?,?)`,
      [
        this.state.anarana,
        this.state.andraikitra
      ]
    );

    ToastAndroid.show(
      "Tafiditra soa aman-tsara",
      ToastAndroid.SHORT
    );

    this.setState({
      anarana: "",
      andraikitra: "",
    });

    this.loadData();

  };


  // HANOKATRA AN'ILAY MODAL MBA HAHAFAHANA MANAO FANOVANA AZY

  openModal = (item) => {

    this.setState({

      modalVisible: true,

      id: item.id_mpikirakira,

      anaranaModif: item.anarana,

      andraikitraModif: item.andraikitra,

      roleModif: item.role

    });

  };



  // HANAOVANA FANOVANA AN'ILAY MPIKIRAKIRA

  modifier = () => {

    db.runSync(

      `UPDATE mpikirakira
       SET role=?
       WHERE id_mpikirakira=?`,

      [

        this.state.roleModif,
        this.state.id

      ]

    );

    ToastAndroid.show(
      "Voahova soa aman-tsara",
      ToastAndroid.SHORT
    );

    this.setState({
      modalVisible: false
    });

    this.loadData();

  };


  // HAMAFA AN'ILAY MPIKIRAKIRA

  supprimer = (item) => {

    Alert.alert(
      "Confirmation",
      "Tena hamafa an'i "+item.anarana+" ve ianao?",
      [
        {
          text: "Tsia",
          style: "cancel"
        },
        {
          text: "Eny",
          onPress: async () => {

            db.runSync(
              "DELETE FROM mpikirakira WHERE id_mpikirakira=?",
              [item.id_mpikirakira]
            );
            await this.context.chargerDemande();

            this.loadData();
            ToastAndroid.show("Voafafa soa aman-tsara", ToastAndroid.SHORT);

          }
        }
      ]
    );

  };



  // HANOME PERMISSION AN'ILAY MPIKIRAKIRA

  approuver = async (item) => {

    db.runSync(
      `
      UPDATE mpikirakira
      SET statut = ?
      WHERE id_mpikirakira = ?
      `,
      [
        "Approuvé",
        item.id_mpikirakira
      ]
    );

    await this.context.chargerDemande();
  
    ToastAndroid.show(
      "Kaonty nekena",
      ToastAndroid.SHORT
    );
  
    this.loadData();
  
  };


  renderItem = ({ item }) => {

    const { user } = this.context;


const DroitModif =
    user?.role === "Proprietaire" ||
    (
        user?.role === "admin" &&
        item.role !== "Proprietaire"
    );

const DroitSuppr =
    user?.role === "Proprietaire" ||
    (
        user?.role === "admin" &&
        item.role !== "Proprietaire"
    );

    return(
      
    <View style={styles.card}>

    <View style={{flex:1}}>
      <Ionicons name="person-outline" size={35} color="#0f9da4" style={{ marginBottom:5 }}/> 
      <Text style={styles.nom}>{item.anarana}</Text>
      <Text style={styles.role}>{item.role}</Text>


      
      <Text style={{ color:item.statut === "Approuvé"? "green": "orange",fontWeight: "bold"}}>
        {item.statut}
      </Text>
    </View>



          {/* Buttons */}

    <View style={styles.actionRow}>
      
      <View style={{ flex:1,alignItems:"flex-end"}}>
        <Text style={{ flex:1,maxWidth:100}}>{item.andraikitra}</Text>
      </View>

      <View style={{ flex:1,flexDirection:"row",justifyContent:"space-evenly",alignItems:"flex-end" }}>

      {item.statut !== "Approuvé" && (

      <TouchableOpacity
          style={[
            styles.actionBtn,
            { backgroundColor:"green" }
          ]}
          onPress={() => this.approuver(item)}
      >

          <Ionicons
              name="checkmark"
              size={22}
              color="white"
          />

      </TouchableOpacity>

      )}


      {DroitModif && (
        <TouchableOpacity
            style={[styles.actionBtn,{backgroundColor:"#2196F3"}]}
            onPress={()=>this.openModal(item)}
        >
            <Ionicons
                name="create-outline"
                size={22}
                color="white"
            />
        </TouchableOpacity>
      )}

        
      {DroitSuppr && (
        <TouchableOpacity
            style={[styles.actionBtn,{backgroundColor:"#F44336"}]}
            onPress={()=>this.supprimer(item)}
        >
            <Ionicons
                name="trash-outline"
                size={22}
                color="white"
            />
        </TouchableOpacity>
      )}

        

  </View>

    </View>

  </View>
    )


    }

  render() {
  
    const { user } = this.context

    return (

      <ThemeContext.Consumer>
        {({theme})=>(

      <View style={{ flex: 1,backgroundColor:theme.colors.background }}>

      <CustomAppBar title="Mpikirakira" navigation={this.props.navigation}/>


        <FlatList
          data={this.state.liste}
          keyExtractor={(item) => item.id_mpikirakira.toString()}
          renderItem={this.renderItem}
        />

        {/* <FAB
          icon="plus"
          color="white"
          style={{
            position: "absolute",
            right: 20,
            bottom: 20,
            backgroundColor: "#0F9DA4",
          }}
          onPress={() => this.openModalAjout()}
        /> */}

        {/* Modal Hanampy Mpikirakira an'ilay application */}

        <Modal
          visible={this.state.modalVisibleAjout}
          transparent={true}
          animationType="slide"
        >

        <View style={styles.modalContainer}>

            <View style={styles.modal}>

              <Text style={styles.title}>
                Hanampy Rahalahy
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Anarana"
                value={this.state.anarana}
                onChangeText={(anarana) => this.setState({ anarana })}
              />

              <TextInput
                style={styles.input}
                placeholder="Andraikitra"
                value={this.state.andraikitra}
                onChangeText={(andraikitra) => this.setState({ andraikitra })}
              />

              <View style={styles.btnRow}>

                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={this.ajouter}
                >
                  <Text style={styles.btnText}>
                    Hampiditra
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() =>
                    this.setState({
                      modalVisibleAjout: false
                    })
                  }
                >
                  <Text style={styles.btnText}>
                    Hiala
                  </Text>
                </TouchableOpacity>

              </View>

            </View>

        </View>
        
        
       </Modal>


        {/* Modal Fanovana Mpikirakira */}
        <Modal
          visible={this.state.modalVisible}
          transparent={true}
          animationType="slide"
        >

          <View style={styles.modalContainer}>

            <View style={styles.modal}>

              <Text style={styles.title}>
                Havaozina
              </Text>

              <Text style={{ fontWeight:'bold' }}>
                {this.state.anaranaModif}
              </Text>
              <Text style={{ fontWeight:'bold' }}>
                {this.state.andraikitraModif}
              </Text>
              
              <Text style={{ marginTop:15,color:"#546E7A" }}>
                Rôle
              </Text>


              <Dropdown
            style={styles.dropdown}
            data={dataApprobation}
            labelField="label"
            valueField="value"
            value={this.state.roleModif}
            placeholder="Safidio rôle"
            onChange={(item) => this.setState({ roleModif: item.value })}
          />
              

              <View style={styles.btnRow}>

                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={this.modifier}
                >
                  <Text style={styles.btnText}>
                    Hanavao
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() =>
                    this.setState({
                      modalVisible: false
                    })
                  }
                >
                  <Text style={styles.btnText}>
                    Hiala
                  </Text>
                </TouchableOpacity>

              </View>

            </View>

          </View>

        </Modal>

      </View>
        )}
      </ThemeContext.Consumer>

    );

  }

}


// =====================================================
// ATO DAHOLO NY STYLE AN'ILAY PEJY MPIKIRAKIRA
// =====================================================


const styles = StyleSheet.create({

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10
  },

  addBtn: {
    backgroundColor: "#0f9da4",
    padding: 12,
    borderRadius: 8,
    alignItems: "center"
  },

  editBtn: {
    backgroundColor: "#2196F3",
    padding: 10,
    borderRadius: 8,
    marginRight: 10
  },

  deleteBtn: {
    backgroundColor: "#E53935",
    padding: 10,
    borderRadius: 8
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold"
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 10,
    marginVertical: 5,
    padding: 15,
    borderRadius: 10,
    elevation: 2
  },

  nom: {
    fontSize: 18,
    fontWeight: "bold"
  },

  role: {
    color: "#666",
    marginTop: 5,
    marginBottom: 10
  },

  btnRow: {
    flexDirection: "row",
    justifyContent: "flex-end"
  },

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)"
  },

  modal: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 10
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    color:"#0F9DA4"
  },

// STYLE BOUTON
actionRow:{
  flex:1,
  flexDirection:"column",
  // justifyContent:"space-evenly",
  // alignItems:"flex-end",
  // borderWidth:1,
  // marginTop:20
},
actionBtn:{
  width:50,
  height:50,
  borderRadius:25,
  justifyContent:"center",
  alignItems:"center",
  elevation:5,
  margin:2
},

dropdown: {
  backgroundColor:"white",   
  borderRadius: 5,
  elevation: 4, 
  padding: 10,
  marginTop: 6, 
  marginBottom: 12, 
}

});