import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Animated, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// {"name": "bulbasaur", "url": "https://pokeapi.co/api/v2/pokemon/1/"}

interface Pokemon {
  name: string;
  image: string;
  imageBack: string;
  types: PokemonType[];
}

interface PokemonType {
  type:{
    name: string;
    url: string;
  }
}

const colorsByType = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD"
}
export default function Index() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const pokemonsPerPage = 10;
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    setLoading(true);
    fetchPokemons();
  }, [currentPage]);

  async function fetchPokemons() {
    try {
      const offset = (currentPage - 1) * pokemonsPerPage;
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/?limit=${pokemonsPerPage}&offset=${offset}`);
      const data = await response.json();
      setTotalPages(Math.ceil(data.count / pokemonsPerPage));

      // fetch details for each pokemon
      const detailedPokemons = await Promise.all(
        data.results.map(async (pokemon: any) => {
          const res = await fetch(pokemon.url);
          const details = await res.json();
          return {
            name: pokemon.name,
            image: details.sprites.other["official-artwork"].front_default || details.sprites.front_default,
            imageBack: details.sprites.back_default,
            types: details.types,
          };
        })
      );
      setPokemons(detailedPokemons);
      setLoading(false);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      setLoading(false);
      console.error("Error fetching pokemons:", error);
    }
  }

  const renderItem = ({ item: pokemon }: { item: Pokemon }) => (
    <Link
      key={pokemon.name}
      href={{ pathname: `/details`, params: { name: pokemon.name } }}
      style={[
        styles.card,
        {
          // @ts-ignore
          backgroundColor: colorsByType[pokemon.types[0].type.name] + '22',
          shadowColor: (colorsByType as Record<string, string>)[pokemon.types[0].type.name],
        },
      ]}
    >
      <View style={{ alignItems: 'center' }}>
        <View style={styles.cardImageWrap}>
          <Image source={{ uri: pokemon.image }} style={styles.cardImage} resizeMode="contain" />
        </View>
        <Text style={styles.name}>
          {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
        </Text>
        <View style={styles.typeContainer}>
          {pokemon.types.map((type) => (
            <Text
              key={type.type.name}
              style={[
                styles.type,
                {
                  // @ts-ignore
                  backgroundColor: colorsByType[type.type.name],
                },
              ]}
            >
              {type.type.name}
            </Text>
          ))}
        </View>
      </View>
    </Link>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C63FF" />
          <Text style={styles.loadingText}>Loading Pokémons...</Text>
        </View>
      ) : (
        <>
          <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
            <FlatList
              data={pokemons}
              renderItem={renderItem}
              keyExtractor={(item) => item.name}
              numColumns={2}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.flatListContent}
              showsVerticalScrollIndicator={false}
            />
          </Animated.View>
          <View style={styles.paginationContainer}>
            <TouchableOpacity
              style={[styles.pageButton, currentPage === 1 && styles.disabledButton]}
              onPress={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <Text style={styles.pageButtonText}>Previous</Text>
            </TouchableOpacity>
            <Text style={styles.pageText}>Page {currentPage} of {totalPages}</Text>
            <TouchableOpacity
              style={[styles.pageButton, currentPage === totalPages && styles.disabledButton]}
              onPress={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              <Text style={styles.pageButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
          {/* <View style={styles.footer}>
            <Text style={styles.footerText}>Developed by Srish</Text>
          </View> */}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: 'transparent',
  },
  footerText: {
    color: '#888',
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    // justifyContent: 'space-between',
    marginBottom: 10,
    // Add padding to the row to prevent cards from touching the screen edge
    paddingHorizontal: 2,
  },
  flatListContent: {
    padding: 16,
    paddingBottom: 32,
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    padding: 16,
    gap: 16,
  },
  card: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 8,
    marginHorizontal: 4, // Add horizontal margin between columns
    flex: 1,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ececec',
    minHeight: 180,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    color: '#6C63FF',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    textTransform: "capitalize",
    marginBottom: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  type: {
    fontSize: 14,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    overflow: 'hidden',
    textTransform: 'capitalize',
  },
  cardImageWrap: {
    width: 140,
    height: 140,
    backgroundColor: '#fff',
    borderRadius: 70,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
  },
  cardImage: {
    width: 120,
    height: 120,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  pageButton: {
    backgroundColor: '#6B7280',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: '#D1D5DB',
  },
  pageButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  pageText: {
    fontSize: 16,
    color: '#4B5563',
  },
});