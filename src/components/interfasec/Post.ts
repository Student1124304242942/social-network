export interface Post  { text: string, id:number, time: number}

export interface ExtendedPost extends Post {
    userId: string
}