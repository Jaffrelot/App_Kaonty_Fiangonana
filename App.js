import React,{ useContext,useState,useCallback } from "react";
import UserProvider,{ UserContext } from "./UserContext";
import ThemeProvider,{ThemeContext} from "./ThemeContext";
import {
  StyleSheet,View
} from "react-native";

import { SafeAreaProvider,useSafeAreaInsets } from "react-native-safe-area-context"

import { 
  NavigationContainer,useFocusEffect 
} from "@react-navigation/native";

import { 
  createStackNavigator 
} from "@react-navigation/stack";

import { 
  createBottomTabNavigator 
} from "@react-navigation/bottom-tabs";

import { 
  Ionicons 
} from "@expo/vector-icons";


import { createTable } from "./database";


import Login from "./Ecran/Login";
import Register from "./Ecran/Register";

import db from "./database";
import Fandraisana from "./Ecran/Fandraisana";
import Kaonty from "./Ecran/Kaonty";
import Lisitra from "./Ecran/Vola_miditra_mivoaka";
import Mpikirakira from "./Ecran/Mpikirakira";



const Stack = createStackNavigator();

const Tab = createBottomTabNavigator();




// PAGE PRINCIPALE APRES LOGIN
function MainTabs(){
  
  // Maka ny utilisateur login
  const { user,nbAttente,chargerDemande } = useContext(UserContext);

// Maka elanelana amin'ny bar navigation systeme android
const insets = useSafeAreaInsets();


  useFocusEffect(
    useCallback(() => {
      chargerDemande();
    }, [chargerDemande])
  );


// dark sy light nav navigation


const { darkMode } = useContext(ThemeContext);
const navBackground = darkMode?"#1B2225":"#FFFFFF";
const activeColor = darkMode?"#25B8BE":"#0F9DA4";
const activeBackground = darkMode?"#263F42":"#E8F6F7";
  

  return (

    <Tab.Navigator


      initialRouteName="Fandraisana"


      screenOptions={({route})=>({


        headerShown:false,


        tabBarActiveTintColor:activeColor,
        tabBarInactiveTintColor:"#90A4AE",
        tabBarStyle:{
          position:"absolute",
          left:50,
          right:50,
          height:68,
          borderTopWidth:0,
          borderRadius:34,
          backgroundColor:navBackground,
          bottom:insets.bottom + 8, // ito ilay mamela espace an'ilay bar navigation
          paddingTop:5,
          paddingBottom:5,
          elevation:8,
          marginBottom: 0,

        },

        tabBarLabelStyle:{
          fontSize:12,
          fontWeight:"600",
          marginBottom:4
        },


        tabBarIcon:({focused,color,size})=>{


          let icon;



          if(route.name==="Fandraisana"){

            icon = focused 
            ? "home" 
            : "home-outline";

          }


          else if(route.name==="Mpikirakira"){

            icon = focused
            ? "person-circle"
            : "person-circle-outline";

          }


          else if(route.name==="Kaonty"){

            icon = focused
            ? "wallet"
            : "wallet-outline";

          }


          else{

            icon = focused
            ? "cash"
            : "cash-outline";

          }



          return(
            <View
            style={[
              styles.iconContainer,
      
              focused && styles.iconContainerActive
            ]}
          >
            <Ionicons

              name={icon}

              size={size}

              color={color}

            />
             </View>

          );


        }


      })}



    >



      <Tab.Screen

        name="Fandraisana"

        component={Fandraisana}

      />



      {user?.role !== "user" && (
    <Tab.Screen
        name="Mpikirakira"
        component={Mpikirakira}
        options={{

          tabBarBadge:nbAttente > 0 ? nbAttente : undefined
          
          
          }}
    />
)}



      <Tab.Screen

        name="Kaonty"

        component={Kaonty}

      />



      <Tab.Screen

        name="Lisitra"

        component={Lisitra}

        options={{

          title:"Vola"

        }}

      />



    </Tab.Navigator>

  );


}


export default class App extends React.Component {



async componentDidMount(){


    try{


      await createTable();


    }

    catch(e){


      console.log(
        "DB INIT ERROR:",
        e
      );


    }


  }

  render(){


    return(



<SafeAreaProvider>

    <ThemeProvider>
      
    <UserProvider>
      <NavigationContainer>


        <Stack.Navigator


          initialRouteName="Login"


          screenOptions={{


            headerShown:false


          }}



        >



          <Stack.Screen

            name="Login"

            component={Login}

          />



          <Stack.Screen

            name="Register"

            component={Register}

          />



          <Stack.Screen

            name="Main"

            component={MainTabs}

          />



        </Stack.Navigator>



      </NavigationContainer>

    </UserProvider>

    </ThemeProvider>

</SafeAreaProvider>


);


  }


}

const styles = StyleSheet.create({

  iconContainer: {

    width: 47,

    height: 35,

    borderRadius: 20,

    alignItems: "center",

    justifyContent: "center",
    

  },


  iconContainerActive: {

    backgroundColor: "#E8F6F7",

  },

});