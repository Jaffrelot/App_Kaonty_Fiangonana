import React, {createContext, useState, useEffect} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import db from "./database";

export const UserContext = createContext();


export default function UserProvider({children}){


    const [user,setUser] = useState(null);

    const [nbAttente, setNbAttente] = useState(0);

const chargerDemande = async () => {

  try {

    const resultat = await db.getAllAsync(
      `
      SELECT COUNT(*) AS total
      FROM mpikirakira
      WHERE statut = ?
      `,
      ["En attente"]
    );

    setNbAttente(resultat[0].total);

  } catch (e) {

    console.log(e);

  }

};


    useEffect(()=>{

        getSession();

    },[]);



    const getSession = async()=>{

        const data = await AsyncStorage.getItem("user");

        if(data){

            setUser(JSON.parse(data));

        }

    };



    const loginUser = async(data)=>{

        await AsyncStorage.setItem(
            "user",
            JSON.stringify(data)
        );

        setUser(data);

    };



    const logoutUser = async()=>{

        await AsyncStorage.removeItem("user");

        setUser(null);

    };



    return(

        <UserContext.Provider
            value={{
                user,
                loginUser,
                logoutUser,
                nbAttente,
                chargerDemande
            }}
        >

            {children}

        </UserContext.Provider>

    );

}