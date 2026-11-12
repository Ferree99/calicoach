// Vetted original anatomical image sequences. Each motion image is two vertical frames.
const base='/exercises/approved/';
export const approvedIllustrations={
 'Pike hold':{slug:'pike-hold',ratio:'660 / 440',staticHold:true},
 'Push-up classici':{slug:'push-up-classici',ratio:'660 / 440'},
 'Push-up inclinati':{slug:'push-up-inclinati',ratio:'660 / 440'},
 'Affondi indietro':{slug:'affondi-indietro',ratio:'660 / 412.5'},
 'Squat a tempo':{slug:'squat-a-tempo',ratio:'660 / 412.5'},
 'Glute bridge':{slug:'glute-bridge',ratio:'660 / 412.5'},
 'Glute bridge con pausa':{slug:'glute-bridge',ratio:'660 / 412.5'},
 'Glute bridge a una gamba':{slug:'glute-bridge-a-una-gamba',ratio:'660 / 412.5'},
 'The Hundred':{motion:'/exercises/custom/the-hundred-motion.svg',ratio:'660 / 412.5',note:'Mantieni le gambe in tabletop e fai piccoli battiti delle braccia, coordinando cinque inspirazioni e cinque espirazioni.'},
 'Reverse snow angels':{motion:'/exercises/custom/reverse-snow-angels-motion.svg',ratio:'660 / 412.5',note:'Muovi le braccia in un arco controllato sopra la testa fino ai fianchi, mantenendo il petto appoggiato e le scapole attive.'}
};
export function illustrationFor(name){
 const item=approvedIllustrations[name];if(!item)return null;return {...item,motion:item.motion||base+item.slug+'-motion.webp',muscles:item.muscles||(item.slug?base+item.slug+'-muscles.webp':null)};
}
