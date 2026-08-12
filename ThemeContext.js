import React, {createContext,useState} from "react";
import {MD3LightTheme, MD3DarkTheme,PaperProvider} from "react-native-paper";


export const ThemeContext = createContext();


export default function ThemeProvider({children}){

    const [darkMode,setDarkMode] = useState(false);


    const theme = darkMode 
    ? MD3DarkTheme 
    : MD3LightTheme;
    const cardColor = darkMode 
    ? {card:"#263238",text:"white"} 
    : {card:"#0F9DA4",text:"white"};
    


    return(

        <ThemeContext.Provider
        value={{
            darkMode,
            setDarkMode,theme,cardColor
        }}
        >

        <PaperProvider theme={theme}>
            {children}
        </PaperProvider>


        </ThemeContext.Provider>

    );

}