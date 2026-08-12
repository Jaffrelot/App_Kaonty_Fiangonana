import React,{Component}from'react';
import{Text,Image,View,StyleSheet,ScrollView}from'react-native';
class ScrollViewExample extends Component{
    state ={
    names:[
    {'name':'Jaffrelot','id':1},
    {'name':'Bizoux','id':2},
    {'name':'Abrivard','id':3},
    {'name':'Elardo','id':4},
    {'name':'Judicael','id':5},
    {'name':'Saturnin','id':6},
    {'name':'Elargic','id':7},
    {'name':'Capistra','id':8},
    {'name':'Licaine','id':9},
    {'name':'Kehi','id':10},
    {'name':'Drula','id':11},
    {'name':'ANDRIATSITOHAINARIVO Jaffrelot','id':12},
    {'name':'ANDRIATSITOHAINARIVO Kehi','id':13},
    {'name':'ANDRIATSITOHAINARIVO Elardo','id':14},
    {'name':'ANDRIATSITOHAINARIVO Capistra','id':15}
    ] }
    render(){
    return(
    <View>
    <ScrollView>
    {
    this.state.names.map((item, index)=>(
    <View key ={item.id} style ={styles.item}>
    <Text>{item.name}</Text>
    </View>
    ))
    }
    </ScrollView>
    </View>
    ) } } 
    export default ScrollViewExample
    const styles =StyleSheet.create ({
    item:{
    flexDirection:'row',
    justifyContent:'space-between',
alignItems:'center',
padding:30,
margin:2,
borderColor:'#2a4944',
borderWidth:1,
backgroundColor:'#d2f7f1'
}
})