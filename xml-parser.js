// XML Parser for RimWorld save files
// Converts the Node.js XML parsing logic to work in the browser

export async function parseRimWorldSave(xmlText) {
    return new Promise((resolve, reject) => {
        try {

            //
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
            
            // Check for parsing errors
            const parseError = xmlDoc.querySelector('parsererror');
            if (parseError) {
                throw new Error('Invalid XML format');
            }
            
            //
            let playerFactionID = null;

            // The players faction will be either a PlayerColony or a PlayerTribe
            for (const faction of xmlDoc.querySelectorAll('allFactions li')) {
                const factionType = faction.querySelector('def')?.textContent;
                if (factionType === 'PlayerColony' || factionType === 'PlayerTribe') {
                    playerFactionID = faction.querySelector('loadID')?.textContent;
                    break;
                }

            }

            //
            if (!playerFactionID) {
                throw new Error('Unable to find the player faction in the save file');
            }

            //
            const playerPawns = [];

            // Find pawns, and extract the data if they are from the players faction and are a human
            for (const thing of xmlDoc.querySelectorAll('thing[Class="Pawn"]')) {

                //make sure the pawn is from the player faction and is a human
                if (thing.querySelector('faction')?.textContent !== `Faction_${playerFactionID}` || thing.querySelector('def')?.textContent !== 'Human') {
                    continue;
                }

                //
                const pawn = {

                    //
                    name: thing.querySelector('name nick')?.textContent || 'Unknown',

                    //
                    shooting:     { level: 0, passion: 0 },
                    melee:        { level: 0, passion: 0 },
                    construction: { level: 0, passion: 0 },
                    mining:       { level: 0, passion: 0 },
                    cooking:      { level: 0, passion: 0 },
                    plants:       { level: 0, passion: 0 },
                    animals:      { level: 0, passion: 0 },
                    crafting:     { level: 0, passion: 0 },
                    artistic:     { level: 0, passion: 0 },
                    medicine:     { level: 0, passion: 0 },
                    social:       { level: 0, passion: 0 },
                    intellectual: { level: 0, passion: 0 },

                };
                
                // Extract skills
                for (const skillElement of thing.querySelectorAll('skills skills li')) {

                    //                    
                    const skillName = skillElement.querySelector('def').textContent.toLowerCase();

                    //
                    const level = parseInt(skillElement.querySelector('level')?.textContent || '0', 10);
                    const passion = ({'Major': 2, 'Minor': 1})[skillElement.querySelector('passion')?.textContent] || 0;;
                    
                    //
                    if (pawn.hasOwnProperty(skillName)) {
                        pawn[skillName] = { level, passion };
                    }
                    
                }
                
                //
                playerPawns.push(pawn);

            }
            
            //
            playerPawns.sort((a, b) => a.name.localeCompare(b.name));

            //
            resolve(playerPawns);
            
        } catch (error) {
            reject(error);
        }
    });
}
