const {
    GraphQLObjectType, GraphQLString, GraphQLInt, GraphQLList,
    GraphQLSchema, GraphQLID, GraphQLBoolean
} = require("graphql");

const Product = require("../models/product");
const Cart = require("../models/cart");


const ProductType = new GraphQLObjectType({
    name: "Product",
    fields: () => ({
        _id: { type: GraphQLID },
        name: { type: GraphQLString },
        price: { type: GraphQLInt },
        image: { type: GraphQLString }
    })
});

const CartItemType = new GraphQLObjectType({
    name: "CartItem",
    fields: () => ({
        product: {
            type: ProductType,
            resolve(parent) {
                return Product.findById(parent.productId);
            }
        },
        quantity: { type: GraphQLInt },
        selected: { type: GraphQLBoolean }
    })
});

const CartType = new GraphQLObjectType({
    name: "Cart",
    fields: () => ({
        _id: { type: GraphQLID },
        userId: { type: GraphQLID },
        items: { type: GraphQLList(CartItemType) }
    })
});


const RootQuery = new GraphQLObjectType({
    name: "RootQueryType",
    fields: {

        getCart: {
            type: CartType,
            args: { userId: { type: GraphQLID } },
            resolve(_, args) {
                return Cart.findOne({ userId: args.userId }).populate("items.productId");
            }
        }
    }
});


const Mutation = new GraphQLObjectType({
    name: "Mutation",
    fields: {

        addToCart: {
            type: CartType,
            args: {
                userId: { type: GraphQLID },
                productId: { type: GraphQLID },
                quantity: { type: GraphQLInt }
            },
            async resolve(_, { userId, productId, quantity }) {

                let cart = await Cart.findOne({ userId });

                if (!cart) cart = await Cart.create({ userId, items: [] });

                const exist = cart.items.find(i => i.productId == productId);

                if (exist) exist.quantity += quantity;
                else cart.items.push({ productId, quantity });

                await cart.save();
                return cart;
            }
        },

        updateCart: {
            type: CartType,
            args: {
                userId: { type: GraphQLID },
                productId: { type: GraphQLID },
                quantity: { type: GraphQLInt }
            },
            async resolve(_, { userId, productId, quantity }) {
                const cart = await Cart.findOne({ userId });
                const item = cart.items.find(i => i.productId == productId);
                if (item) item.quantity = quantity;
                await cart.save();
                return cart;
            }
        },

        removeFromCart: {
            type: CartType,
            args: {
                userId: { type: GraphQLID },
                productId: { type: GraphQLID }
            },
            async resolve(_, { userId, productId }) {
                const cart = await Cart.findOne({ userId });
                cart.items = cart.items.filter(i => i.productId != productId);
                await cart.save();
                return cart;
            }
        },

        // ✔ Chọn SP để checkout
        selectProductCheckout: {
            type: CartType,
            args: {
                userId: { type: GraphQLID },
                productIds: { type: GraphQLList(GraphQLID) } 
            },
            async resolve(_, { userId, productIds }) {
                const cart = await Cart.findOne({ userId });

                cart.items.forEach(i => {
                    i.selected = productIds.includes(String(i.productId));
                });

                await cart.save();
                return cart;
            }
        }
    }
});

module.exports = new GraphQLSchema({
    query: RootQuery,
    mutation: Mutation
});
