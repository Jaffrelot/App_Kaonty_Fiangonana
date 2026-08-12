import React from "react";
import { View, Text,TouchableOpacity } from "react-native";
import { Appbar } from "react-native-paper";
import { UserContext } from "../UserContext";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../ThemeContext";


export default class CustomAppBar extends React.Component {


  static contextType = UserContext;


  logout = () => {

    this.context.logoutUser();

    this.props.navigation.replace("Login");

  };


  render(){

    const { user } = this.context;
    
    
    return(
    
    <ThemeContext.Consumer>
    
    {({darkMode,setDarkMode})=>(
    
    <Appbar.Header 
    style={{
    backgroundColor: darkMode ? "#121212" : "#0f9da4"
    }}
    >
    
    
    <Appbar.Content
    
    title={
    <View>
    
    <Text style={{
    fontSize:18,
    fontWeight:"bold",
    color:"white"
    }}>
    {this.props.title}
    </Text>
    
    
    <Text style={{
    fontSize:12,
    color:"#ddd"
    }}>
    {user?.username}
    </Text>
    
    </View>
    }
    
    />
    
    
    <TouchableOpacity
    onPress={()=>setDarkMode(!darkMode)}
    style={{
    marginRight:15
    }}
    >
    
    <Ionicons
    
    name={
    darkMode
    ? "sunny"
    : "moon"
    }
    
    size={25}
    
    color="white"
    
    />
    
    </TouchableOpacity>
    
    
    
    <Appbar.Action
    
    icon="logout"
    
    color="white"
    
    onPress={this.logout}
    
    />
    
    
    </Appbar.Header>
    
    )}
    
    </ThemeContext.Consumer>
    
    
    );
    
    }

}