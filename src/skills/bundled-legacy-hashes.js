/**
 * Installed bundle hashes for every bundled-skill version shipped through
 * the English prompt translation (including the translated-but-still
 * Chinese-first wording it replaced).
 *
 * A skill whose installed hash is in this set is a stock bundled copy, so
 * the startup reseed may replace it with the current bundled text. A hash
 * outside the set is either current bundled text or a user edit and is
 * left untouched. Generated from the committed history; bump `version`
 * when adding a new legacy hash.
 */
export const LEGACY_BUNDLED_SKILL_HASHES = Object.freeze({
    version: 1,
    skills: Object.freeze({
        'canon-scout-method-zh': Object.freeze([
            'eecabc79ea7f9595c63d27973c17c6560fcc182b7f8402895ddee010ce34f978',
        ]),
        'chat-scout-method-zh': Object.freeze([
            '90379d9f232e97e9a78d19d0e6e1537a66575136d606fffff6ba7f2a2fc56cba',
        ]),
        'continuity-critic-method-zh': Object.freeze([
            '04d4e52d532f1abd0dc22d34d9ba4f294df1637c03ec7c718a97584c89f13a12',
            '51a89a436691c789a56335cdef7b6141dcf7e931c89bcb5c35ed3e54d4c65af8',
        ]),
        'director-anti-cliche-zh': Object.freeze([
            '6013996fd6c2f5ee7a676650264e79f5eb03765e978e2029d0aefe887f3dd950',
            'bb305f6787f37122d2b85547033da92b386885f04c05bb732e7e9bb5e5344629',
            'd31c0ddd3d6e987388ed47d39dfc2e591f00e0749d27fc71e359530a03fe7613',
            'f9df6e5849efbf31c2d8ecfdeafadab4ff093c57f38ee0dde921937f237b0418',
        ]),
        'director-character-voice-zh': Object.freeze([
            '09bb4f21d886186496e988773acf485d1cbe8a2ba07f0c60fd2cb66885da6512',
            'aa9657eeee8acd3dab5f77106dffc545753b51f4e24c1d940b7fce63d1598e93',
            'b9a1abd77b43b91e5988ec9adf0bed64b5b8d543330192f4136d58acecd0a304',
        ]),
        'director-dispatch-protocol-zh': Object.freeze([
            '5a368daa3f3967c687dcef66d9bdf142f77690ba33b8671e35c23bdde2c73db3',
            'b3bde2df26fc9f72df92821b3a2ac7aff7cf3ea6b9a6604bbb93ea20d3534e81',
            'b3ce1596551e6866fc32d2cd659d87ee7e85c88773007f86581b31de5fa54c15',
        ]),
        'director-no-meta-zh': Object.freeze([
            '23ea78cd57f7bd48bbccac67f00c4ddb43a7b37afd228cef792169fae2b4e369',
            '2d91ba0b3b37b4db55d84ba367ec830c58e9b85ec6c37a2333a75adb31b8609b',
            'e45a19e86c3653e6c35e1093ca3d7dabcaca3a904285f1ab5b594226d67a0288',
        ]),
        'director-output-discipline-zh': Object.freeze([
            '6dacdef8de91d3feb14699e1300fee770b5f41d1d410a4db9635cd0cd4eee214',
            '8a85a98ec6771c1f17c9bda1fee0765f5a8911f94c47a7081c33d0ffe8c790ef',
        ]),
        'director-turn-workflow-zh': Object.freeze([
            '5893796db8b4d0d4ecd3229e9745ce7cf430a1e8e0825d3b659f42e63fa088aa',
            'aace63e25a1b898b18c3f6840c2c4207ec96d4e68f05e6b44daee8cc58bba437',
            'e9ab93669d95bfa485840f3d611b92349fecfbeac7103408c19b9ef12d55bbd9',
        ]),
        'director-zh-style-baseline': Object.freeze([
            '0ba25c88b0084fcdff02fa172986e38061ebaaccddeeea7d6755a6cc40d1a9ba',
            '2868ba80825ddfdd8e52655819ddb52abcdaff768cef0e80ca5294d4ef3105dd',
            '8d51843d48c363f30bb42ce9e062aa31761f09ae413e9b0f17eb79d203e24f25',
        ]),
        'draft-writer-style-zh': Object.freeze([
            '8206ddc7762c492addf8213390744b24ca1cba1f97d4e50123b3b82747851112',
            'a1bdf1a14a02fb6c093a87840de64d68d28271edbb77060cb6c53297f34edb40',
            'a4bcf0c90cc4338d25ed437e0bc65961076463c63c9c10dc802dfb1e34eb0e22',
        ]),
        'epistemic-scout-method-zh': Object.freeze([
            '9425e6d3a906a3a88aff1b29021df7f900888234d8e3d51c77126a328cbe2a81',
        ]),
        'event-summary-rules-zh': Object.freeze([
            '04cc4b54d869e46fe50e44f1bba5d8ba90401d9ebe9780786394187e85450b61',
            '233ac4a7da0987430661df28d4bb4327050880533e9b039d25d003ad111acd3d',
            '988319ffd964d73e0d181e8452975ba4abbeb73bfb90d347cbfa8588819e6931',
            'fa7d4bfd27e7d38172d7b32a7d96a8a02e7308e7baf9d266fbf0d3683083651a',
            'fb0fb44794b9fe21b71ad0e7c6940b36191f98f87915f30aa246e959fd09ff1d',
        ]),
        'intent-scout-method-zh': Object.freeze([
            '2ef0a2196df2067262ca0db7b4c7a6b9bd0e84a0334790144a0e5f1bb71845d5',
            '4ac484a8f99c0e44fc4f4c63eb0e85a8237b27cf42c45acc6fb3a69baf3229dd',
        ]),
        'lorebook-scout-method-zh': Object.freeze([
            '84326ad748c7977ee62025c55592d839bc800982a4a187dfe1dd04fcac74eee3',
        ]),
        'memory-curator-method-zh': Object.freeze([
            '343ae4756c58a83a302547466b659efe8078328971a2ed46242d3e3ffc6e0395',
            '6907527d2247f7ca2dd3218852f34db28dbb4251fa64077a5e4d338a3e39fe88',
            '918ab292590fb5d4f11d886341f9bbe5ed815fafaa507c88034fa2468bb1ae54',
            '9741cc848a676b703fca7cb79929287bc6f3ae9dc8b1cc7ca8fbfb59ef9c298b',
            'ecdff6f0c6e5cae4a56dc4a59d2722cbab299347302374e7d47cb3a778e3e1fa',
        ]),
        'memory-scout-method-zh': Object.freeze([
            '52a3ed8129965fde2d53a42653781d81f73b7fba77e2c76420602878d64ef320',
            'b4b89c2b4a7bd4297a69309f5d01394c2085d7f7e897d7c4f6eb4de992534d4f',
        ]),
        'notes-curator-method-zh': Object.freeze([
            '8c74e95bdab6ea4866fb62d2984803c411974dd3b226cd58b7c31d2f843534f7',
        ]),
        'notes-pickup-scout-method-zh': Object.freeze([
            '045438fb2abaff2df137c6dc6d694e5fa906ee8e923696b082b3d473b5b5ebc5',
        ]),
        'plot-brainstormer-method-zh': Object.freeze([
            '2c4075f87b79828c1384aedd13952e29db5d173fcfbf931f7eb4e209196118b1',
        ]),
        'voice-critic-method-zh': Object.freeze([
            '670e40c7489f15ce5f521a304bd4ce9b57632ff6f5296259b54f955d83375bc1',
            '91219e739a18d71262dada28198d1d787288c10b6208da045579c5c5dcb58ea3',
            'd7cf8551490f0eef3787e3dba84f9941722e88d548edae903e01756592f7fb7e',
        ]),
    }),
});
